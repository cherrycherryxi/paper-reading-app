#!/usr/bin/env python3
"""Read-only local/public ReadJot health probe; no model, database or credentials."""
import argparse
import datetime as dt
import fcntl
import json
import os
from pathlib import Path
import subprocess
import tempfile
import time

ENDPOINTS = {
    "local": "http://127.0.0.1:8790/api/health",
    "public": "https://read.readjot.com/api/health",
}
DEFAULT_PATH = Path.home() / "Library/Application Support/Paper Reading App/Monitoring"

def probe(url):
    start = time.monotonic()
    # System curl uses the system TLS trust store. No credentials, redirects or cookies.
    args = ["/usr/bin/curl", "--disable", "--silent", "--show-error", "--fail",
            "--connect-timeout", "4", "--max-time", "8", "--max-filesize", "4096",
            "--header", "Cache-Control: no-cache", "--header", "Accept: application/json",
            "--write-out", "\n%{http_code}"]
    if url.startswith("http://127.0.0.1:"):
        args.extend(["--noproxy","*"])
    try:
        result = subprocess.run(args + [url], capture_output=True, timeout=10, check=True)
        body, status = result.stdout.rsplit(b"\n",1)
        parsed = json.loads(body)
        ok = status == b"200" and isinstance(parsed, dict) and parsed.get("ok") is True
    except (OSError, subprocess.SubprocessError, ValueError, TypeError):
        ok = False
    return ok, round((time.monotonic()-start)*1000)

def advance(previous, ok, elapsed_ms):
    """Two consecutive failures trigger incident; two successes confirm recovery."""
    counter = previous.get("streak", 0)
    streak = min(2, max(0, counter)+1) if ok else max(-2, min(0, counter)-1)
    incident = previous.get("incident", False)
    notified = previous.get("notified", False)
    if streak <= -2:
        incident = True
    elif streak >= 2:
        incident = False
    return {"streak":streak, "incident":incident, "notified":notified,
            "ok":ok, "latency_ms":elapsed_ms}

def save(path, data):
    with tempfile.NamedTemporaryFile(mode="w", dir=path.parent, delete=False) as tmp:
        tmp_path = Path(tmp.name)
        json.dump(data, tmp)
        tmp.flush()
        os.fsync(tmp.fileno())
    try:
        os.replace(tmp_path, path)
    finally:
        tmp_path.unlink(missing_ok=True)

def notify(label, incident):
    description = {"local":"本机健康接口", "public":"公网健康接口"}[label]
    status = "连续两次失败，请检查服务" if incident else "连续两次正常，已恢复"
    # Fixed text only. No raw response, user names, mail addresses, DB or log content.
    code = f'display notification "{description}：{status}" with title "ReadJot"'
    return subprocess.run(["/usr/bin/osascript","-e",code], timeout=10,
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode == 0

def run(directory, check=probe, send=notify):
    directory.mkdir(mode=0o700, parents=True, exist_ok=True)
    with (directory/"monitor.lock").open("a") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            return None
        path = directory/"status.json"
        previous = json.loads(path.read_text()) if path.exists() else {}
        state = {"checked_at":dt.datetime.now(dt.timezone.utc).isoformat(), "endpoints":{}}
        for name,url in ENDPOINTS.items():
            ok, ms = check(url)
            state["endpoints"][name] = advance(previous.get("endpoints",{}).get(name,{}),ok,ms)
        save(path,state)
        # Delivery success controls watermark; if notifier fails retry next run.
        for name,item in state["endpoints"].items():
            if item["incident"] != item["notified"]:
                try:
                    delivered = send(name, item["incident"])
                except (OSError, subprocess.SubprocessError):
                    delivered = False
                if delivered:
                    item["notified"] = item["incident"]
                    save(path,state)
        return state

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--once", action="store_true", help="probe only, no state or notification")
    parser.add_argument("--state-dir", type=Path, default=DEFAULT_PATH)
    args = parser.parse_args()
    if args.once:
        data = {name:dict(zip(("ok","latency_ms"),probe(url))) for name,url in ENDPOINTS.items()}
        print(json.dumps(data))
        raise SystemExit(0 if all(item["ok"] for item in data.values()) else 1)
    state = run(args.state_dir)
    print(json.dumps(state))
