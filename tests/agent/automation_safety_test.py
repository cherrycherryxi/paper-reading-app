"""Safety contracts for the replacement automation design (no real model or network)."""
import importlib.util
import json
import os
from pathlib import Path
import plistlib
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
CODEX = ROOT / "scripts/codex"
spec = importlib.util.spec_from_file_location("health_monitor", CODEX/"health-monitor.py")
monitor = importlib.util.module_from_spec(spec)
spec.loader.exec_module(monitor)

class AutomationSafetyTests(unittest.TestCase):
    def test_retired_tasks_are_closed_even_with_old_dry_run_switches(self):
        names = ("nightly-triage", "nightly-implement", "nightly-explore", "paper-morning",
                 "paper-implement-poll", "paper-wrapup", "weekly-prod-release",
                 "weekly-report", "product-owner-monday")
        with tempfile.TemporaryDirectory() as tmp:
            for name in names:
                result = subprocess.run(["/bin/bash",str(CODEX/(name+".sh"))],
                    cwd=tmp,env={"PATH":"/usr/bin:/bin","PAPER_NIGHTLY_DRY_RUN":"1",
                                 "PAPER_RELEASE_DRY_RUN":"1","AGENT_RUNNER_ALLOW_UNSAFE":"1"},
                    text=True,capture_output=True,timeout=3)
                self.assertEqual(result.returncode,78,name)
                self.assertIn("no task executed",result.stderr)
            self.assertEqual(list(Path(tmp).iterdir()),[])
    def test_archived_launchagents_are_disabled(self):
        for f in (CODEX/"launchd").glob("*.plist"):
            self.assertTrue(plistlib.loads(f.read_bytes())["Disabled"],f.name)
    def test_release_requires_exact_sha_before_network_or_prod(self):
        result = subprocess.run(["bash",str(CODEX/"deploy-prod.sh"),"--yes"],cwd=ROOT,
                                capture_output=True,text=True,timeout=5)
        self.assertNotEqual(result.returncode,0)
        self.assertIn("完整 SHA",result.stderr)
        source=(CODEX/"deploy-prod.sh").read_text()
        self.assertIn('git push "$REMOTE" "$TARGET:refs/heads/main"',source)
        self.assertNotIn('git push "$REMOTE" feature/agent',source)
        self.assertIn("verify-release-assets.py",source)
        self.assertIn("release.lock",source)
        self.assertIn("git -C \"$PROD\" merge --ff-only",source)
    def test_release_notes_preparation_uses_only_local_review_branch(self):
        import shutil
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp); repo=root/"repo"; remote=root/"remote.git"
            repo.mkdir()
            def git(*args):
                return subprocess.check_output(["git","-C",str(repo),*args],stderr=subprocess.DEVNULL).decode().strip()
            git("init","-q"); git("config","user.email","fixture@example.test"); git("config","user.name","Fixture")
            git("checkout","-qb","main")
            dest=repo/"scripts/codex"; dest.mkdir(parents=True)
            for script in ("deploy-prod.sh","release-hook.sh"):
                shutil.copy2(CODEX/script,dest/script)
            git("add","."); git("commit","-qm","base"); base=git("rev-parse","HEAD")
            subprocess.run(["git","init","--bare","-q",str(remote)],check=True)
            git("remote","add","origin",str(remote)); git("push","-q","origin","main")
            git("checkout","-qb","feature/agent")
            (repo/"app.js").write_text("fixture")
            git("add","app.js"); git("commit","-qm","fix: fixture"); target=git("rev-parse","HEAD")
            git("push","-q","origin","feature/agent")
            args=["bash",str(dest/"deploy-prod.sh"),"--prepare-notes","--expected-sha="+target]
            result=subprocess.run(args,cwd=repo,capture_output=True,text=True,timeout=10)
            self.assertEqual(result.returncode,0,result.stderr)
            note=list((repo/"docs/releases").glob("*.md"))[0].read_text()
            self.assertIn(target,note); self.assertIn(base,note)
            self.assertEqual(git("rev-parse","origin/main"),base)
            self.assertEqual(git("rev-parse","origin/feature/agent"),target)
            self.assertEqual(git("rev-parse","HEAD"),target)
    def test_monitor_no_false_positive_and_retries_failed_delivery(self):
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)
            calls=[]
            def bad(_): return False,42
            def good(_): return True,10
            def fail(name,incident): calls.append((name,incident)); return False
            def success(name,incident): calls.append((name,incident)); return True
            monitor.run(path,bad,fail)
            self.assertEqual(calls,[])
            monitor.run(path,bad,fail)
            self.assertEqual(len(calls),2)
            monitor.run(path,bad,success)
            self.assertEqual(len(calls),4)
            monitor.run(path,bad,success)
            self.assertEqual(len(calls),4)
            monitor.run(path,good,success)
            self.assertEqual(len(calls),4)
            monitor.run(path,good,success)
            self.assertEqual(calls[-2:],[("local",False),("public",False)])
            state=json.loads((path/"status.json").read_text())
            self.assertTrue(all(not item["incident"] and not item["notified"] for item in state["endpoints"].values()))
    def test_scope_validator_rejects_staged_committed_and_untracked_escape(self):
        script=CODEX/"validate-agent-diff.py"
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)
            def git(*args):
                return subprocess.check_output(["git","-C",tmp,*args],stderr=subprocess.DEVNULL).decode().strip()
            git("init","-q"); git("config","user.email","fixture@example.test"); git("config","user.name","Fixture")
            (path/"app.js").write_text("original")
            (path/"outside").write_text("original")
            git("add","."); git("commit","-qm","base"); base=git("rev-parse","HEAD")
            def validate():
                return subprocess.run([os.sys.executable,str(script),"--base",base,"--allow","app.js"],
                                      cwd=tmp,capture_output=True).returncode
            (path/"app.js").write_text("approved")
            self.assertEqual(validate(),0)
            (path/"outside").write_text("escape")
            git("add","outside")
            (path/"outside").write_text("original")
            self.assertNotEqual(validate(),0)
            git("commit","-qm","escape")
            self.assertNotEqual(validate(),0)
            git("reset","--hard",base)
            (path/"app.js").write_text("approved")
            (path/"untracked").write_text("escape")
            self.assertNotEqual(validate(),0)
    def test_release_asset_validation_handles_relative_paths(self):
        spec=importlib.util.spec_from_file_location("assets",CODEX/"verify-release-assets.py")
        assets=importlib.util.module_from_spec(spec); spec.loader.exec_module(assets)
        with tempfile.TemporaryDirectory() as tmp:
            html=""
            for name in ("app.js","chat.js","styles.css"):
                (Path(tmp)/name).write_text(name)
                html+=f'<script src="./{name}?v=1"></script>'
            def response(url,limit):
                return url.split("/")[-1].split("?")[0].encode()
            self.assertTrue(assets.verify("https://read.readjot.com",tmp,html,response))
            self.assertFalse(assets.verify("https://read.readjot.com",tmp,html.replace("?v=1",""),response))
    def test_ci_is_pinned_read_only_and_no_model(self):
        source=(ROOT/".github/workflows/ci.yml").read_text()
        self.assertIn("persist-credentials: false",source)
        self.assertIn("python -m pytest tests/ -v",source)
        self.assertIn("timeout-minutes: 15",source)
        self.assertNotIn("OPENAI_API_KEY",source)
        import re
        self.assertTrue(all(re.fullmatch(r"[0-9a-f]{40}",x) for x in re.findall(r"uses: [^@]+@([^\s]+)",source)))
    def test_external_health_has_no_checkout_credentials_or_write(self):
        source=(ROOT/".github/workflows/health-public.yml").read_text()
        self.assertIn("permissions: {}",source)
        self.assertIn("sleep 20",source)
        self.assertIn("jq -e '.ok == true'",source)
        self.assertNotIn("uses:",source)
        self.assertNotIn("secrets.",source)
        self.assertNotIn("launchctl",source)
    def test_old_review_workflows_cannot_run(self):
        for name in ("claude.yml","claude-code-review.yml","codex-address-review.yml"):
            source=(ROOT/".github/workflows"/name).read_text()
            self.assertIn("workflow_dispatch",source)
            self.assertIn("false",source)
            self.assertNotIn("secrets.",source)
            self.assertNotIn("uses:",source)

if __name__ == "__main__":
    unittest.main()
