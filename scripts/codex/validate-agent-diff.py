#!/usr/bin/env python3
"""Fail-closed scope validator for a cloud canary's owner-approved exact paths.

Read-only validation, not an OS isolation boundary. Run before commit and again
against the committed tree before publishing an implementation draft PR.
"""
import argparse
import os
from pathlib import PurePosixPath, Path
import re
import subprocess

PRODUCT = {"app.js","chat.js","index.html","styles.css","app_server.py","reading_mcp_server.py",
           "mcp_dispatcher.py","tool_schema_provider.py","deep_reading.py"}

def git(*args):
    return subprocess.check_output(["git",*args])

def path_allowed(path):
    p=PurePosixPath(path)
    return (
        str(p)==path and not p.is_absolute() and ".." not in p.parts
        and not any(part.startswith(".") for part in p.parts)
        and (path in PRODUCT or (
            len(p.parts)==3 and p.parts[:2] in (("tests","frontend"),("tests","agent"))
            and path.endswith((".test.js","_test.py"))
        ))
    )

def verify(base, allowed):
    if not re.fullmatch("[a-f0-9]{40}",base) or git("rev-parse","--verify",base+"^{commit}").decode().strip()!=base:
        raise ValueError("base must be a verified full commit SHA")
    if not allowed or any(not path_allowed(p) for p in allowed):
        raise ValueError("invalid owner-approved path")
    # Inspect all three states: worktree, index, committed delta; also untracked files.
    results = [git("diff","--name-only","-z","--no-renames",base,"--"),
               git("diff","--cached","--name-only","-z","--no-renames",base,"--"),
               git("diff","--name-only","-z","--no-renames",base,"HEAD","--"),
               git("ls-files","--others","--exclude-standard","-z")]
    changed={os.fsdecode(p) for raw in results for p in raw.split(b"\0") if p}
    if not changed or not changed<=set(allowed):
        raise ValueError("empty or out-of-scope change")
    for path in changed:
        if any(x.is_symlink() for x in (Path(path),*Path(path).parents)):
            raise ValueError("symlinks not permitted")
        for snapshot in (git("ls-files","-s","--",path),git("ls-tree","HEAD","--",path)):
            if any(line.split()[0] not in (b"100644",b"100755") for line in snapshot.splitlines() if line):
                raise ValueError("non-regular file or unmerged index")
    return sorted(changed)

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--base",required=True)
    parser.add_argument("--allow",action="append",required=True)
    args=parser.parse_args()
    try:
        print("\n".join(verify(args.base,args.allow)))
    except (ValueError,subprocess.CalledProcessError) as error:
        parser.exit(1,f"Rejected: {error}\n")
