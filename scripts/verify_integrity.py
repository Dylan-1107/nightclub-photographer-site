"""核验素材、登记文件与原版 kit；只读检查，不修复或覆盖文件。"""

import hashlib
import json
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT.parents[2] / "taste-skill" / "skills" / "taste-skill"
BASE = "4a4935a"
sys.stdout.reconfigure(encoding="utf-8")


def sha256(file):
    digest = hashlib.sha256()
    with file.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def main():
    issues = []
    portfolio = json.loads((ROOT / "portfolio.json").read_text(encoding="utf-8-sig"))
    counts = {kind: sum(item["kind"] == kind for item in portfolio) for kind in ("photo", "video")}
    if counts != {"photo": 25, "video": 14}:
        issues.append(f"登记数量发生变化：{counts}")
    original_paths = ["assets/photos", "assets/thumbs", "assets/videos_compressed", "portfolio.json", "videos.json"]
    changed = subprocess.run(["git", "diff", "--name-only", BASE, "--", *original_paths], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True).stdout.strip()
    if changed:
        issues.append("与初始提交相比，原素材或登记文件有变更：" + changed)
    files = list(dict.fromkeys(item["file"] for item in portfolio))
    originals = []
    for source in files:
        file = ROOT / source
        if not file.is_file():
            issues.append("登记的文件缺失：" + source)
        else:
            originals.append({"file": source, "bytes": file.stat().st_size, "sha256": sha256(file)})
    manifest = json.loads((ROOT / "media-web.json").read_text(encoding="utf-8"))
    for source, asset in manifest["assets"].items():
        if sha256(ROOT / source) != asset["sha256"]:
            issues.append("压图前后来源哈希不符：" + source)
        for variant in asset["variants"]:
            if not (ROOT / variant["file"]).is_file():
                issues.append("网页副本缺失：" + variant["file"])
    kit = json.loads((ROOT / "evidence/kit-files.json").read_text(encoding="utf-8-sig"))
    for item in kit:
        copy = ROOT / item["file"]
        official = SKILL / item["file"]
        if sha256(copy).lower() != item["sha256"].lower() or sha256(copy) != sha256(official):
            issues.append("kit 与原版不符：" + item["file"])
    branch = subprocess.run(["git", "branch", "--show-current"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
    if branch != "Dylan-1107/codex-redesign":
        issues.append("不在授权分支：" + branch)
    result = {"checkedAt": datetime.now(timezone(timedelta(hours=8))).isoformat(), "baseline": BASE, "branch": branch, "counts": counts, "registeredFiles": originals, "webCopies": sum(len(asset["variants"]) for asset in manifest["assets"].values()), "kitFiles": len(kit), "issues": issues}
    (ROOT / "evidence/after/integrity.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"分支 {branch}；登记 {counts['photo']} 张照片 / {counts['video']} 条视频；网页副本 {result['webCopies']}；原版 kit {len(kit)}；问题 {len(issues)}")
    if issues:
        for issue in issues:
            print(issue)
        raise SystemExit(1)


if __name__ == "__main__":
    main()
