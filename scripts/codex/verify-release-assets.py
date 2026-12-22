"""Verify versioned frontend assets actually served by a release, without user data."""
import re
import sys
from pathlib import Path
from urllib.parse import urljoin, urlsplit
import subprocess

def fetch_asset(url, limit):
    args=["/usr/bin/curl","--disable","--silent","--show-error","--fail",
          "--connect-timeout","4","--max-time","10","--max-filesize",str(limit+1),
          "--header","Cache-Control: no-cache","--write-out","\n%{http_code}"]
    if url.startswith("http://127.0.0.1:"):
        args.extend(["--noproxy","*"])
    result=subprocess.run(args+[url],capture_output=True,timeout=12,check=True)
    content,status=result.stdout.rsplit(b"\n",1)
    if status!=b"200":
        raise ValueError("unexpected HTTP status")
    return content

def verify(base, prod, html, fetch=fetch_asset):
    for filename in ("app.js", "chat.js", "styles.css"):
        matches = re.findall(r"""(?:src|href)=["']([^"']+)["']""", html)
        paths = [p for p in matches if urlsplit(p).path in (filename,"./"+filename,"/"+filename)]
        if len(paths) != 1 or not urlsplit(paths[0]).query or urlsplit(paths[0]).netloc or urlsplit(paths[0]).scheme:
            return False
        url = urljoin(base+"/", paths[0])
        expected = (Path(prod)/filename).read_bytes()
        if fetch(url,len(expected)) != expected:
            return False
    return True

if __name__ == "__main__":
    try:
        sys.exit(0 if verify(sys.argv[1], sys.argv[2], Path(sys.argv[3]).read_text()) else 1)
    except (OSError, ValueError, subprocess.SubprocessError):
        sys.exit(1)
