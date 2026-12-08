#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Bring new news pieces to the checkout on ordinarydata and publish them, and nothing else (deploy/README.md,
"News pieces").

NewsDesk pushes each piece as one file in news/. Run by cron every 5 minutes, this fetches, and if every commit
between HEAD and origin/main changes only files under news/, fast-forwards. If anything else has changed too (a
marketing note, a page not published yet), it brings in only the news/ folder as origin/main has it and leaves the
rest for the normal deploy (`git pull --ff-only && uv run deploy/site.py`), whose pull passes over the news files
already here, since they are the same. Then, if news/ is not what the published site was made from (the fingerprint
deploy/site.py leaves in news/.published in the web folder), it runs deploy/site.py, so a new piece shows and a
deleted one goes. Prints one line per step; exits 1 only when something failed.

Run: uv run deploy/pull_news.py [--repo PATH] [--branch main] [--web FOLDER] [--no-publish]
"""

import argparse
import hashlib
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WEB = Path.home() / "domains" / "endlessmind.com"


def git(repo: Path, *args: str) -> subprocess.CompletedProcess:
    return subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True)


def changed(repo: Path, upstream: str) -> list[str]:
    """Every file any commit between HEAD and upstream touched (a file changed and changed back still counts)."""
    log = git(repo, "log", "--format=", "--name-only", "--no-renames", "-m", f"HEAD..{upstream}")
    diff = git(repo, "diff", "--name-only", "--no-renames", "HEAD", upstream)
    return sorted({line.strip() for line in (log.stdout + diff.stdout).splitlines() if line.strip()})


def pull_news(repo: Path = ROOT, branch: str = "main", folder: str = "news") -> tuple[bool, str]:
    """(it worked, one line saying what it did)."""
    upstream = f"origin/{branch}"
    r = git(repo, "fetch", "-q", "origin", branch)
    if r.returncode:
        return False, f"pull_news: fetch failed: {r.stderr.strip()}"
    head, there = git(repo, "rev-parse", "HEAD").stdout.strip(), git(repo, "rev-parse", upstream).stdout.strip()
    if head == there:
        return True, "pull_news: up to date, nothing to do"
    if git(repo, "merge-base", "--is-ancestor", "HEAD", upstream).returncode:
        return True, f"pull_news: this checkout has commits {upstream} lacks; nothing done (deploy or fix by hand)"
    files = changed(repo, upstream)
    others = [f for f in files if not f.startswith(f"{folder}/")]
    if others:
        news = [f for f in files if f.startswith(f"{folder}/")]
        if not news or git(repo, "diff", "--quiet", upstream, "--", folder).returncode == 0:
            return True, (f"pull_news: {len(others)} file(s) outside {folder}/ changed and no news; nothing done, "
                          f"left for the deploy")
        r = git(repo, "restore", "--source", upstream, "--staged", "--worktree", "--", folder)
        if r.returncode:
            return False, f"pull_news: bringing in {folder}/ alone failed: {r.stderr.strip()}"
        return True, (f"pull_news: brought in {folder}/ alone as {there[:7]} has it ({', '.join(news)}); "
                      f"{len(others)} other file(s) left for the deploy ({', '.join(others[:3])}"
                      f"{', ...' if len(others) > 3 else ''})")
    r = git(repo, "merge", "--ff-only", "-q", upstream)
    if r.returncode:
        return False, f"pull_news: fast-forward failed: {r.stderr.strip()}"
    return True, f"pull_news: brought in {len(files)} news file(s) ({head[:7]}..{there[:7]}): {', '.join(files)}"


def fingerprint(folder: Path) -> str:
    """The same fingerprint as news_fingerprint() in deploy/site.py."""
    digest = hashlib.sha256()
    for file in sorted(folder.glob("*.md")) if folder.is_dir() else []:
        digest.update(file.name.encode() + b"\0" + file.read_bytes() + b"\0")
    return digest.hexdigest()


def publish(repo: Path, web: Path) -> tuple[bool, str]:
    """Run deploy/site.py if the published news is not made from news/ as it is now."""
    stamp = web / "news" / ".published"
    try:
        published = stamp.read_text(encoding="utf-8").strip()
    except OSError:
        published = ""
    if published == fingerprint(repo / "news"):
        return True, "pull_news: the published news is current"
    r = subprocess.run([sys.executable, str(repo / "deploy" / "site.py"), str(web)], capture_output=True, text=True)
    if r.returncode:
        return False, f"pull_news: deploy/site.py failed: {(r.stderr or r.stdout).strip()[-500:]}"
    return True, f"pull_news: published the news again ({r.stdout.strip().splitlines()[0] if r.stdout.strip() else 'done'})"


def main() -> int:
    ap = argparse.ArgumentParser(description="Bring in news/ alone and publish it when it changed.")
    ap.add_argument("--repo", type=Path, default=ROOT)
    ap.add_argument("--branch", default="main")
    ap.add_argument("--web", type=Path, default=WEB, help="the web folder deploy/site.py publishes to")
    ap.add_argument("--no-publish", action="store_true", help="bring news/ in, but do not run deploy/site.py")
    a = ap.parse_args()
    ok, line = pull_news(a.repo, a.branch)
    print(line, flush=True)
    if ok and not a.no_publish:
        ok, line = publish(a.repo, a.web)
        print(line, flush=True)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
