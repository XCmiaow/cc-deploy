#!/usr/bin/env python3
"""
Prepare deploy package: collect skills from local dev machine, depersonalize, pack.

Usage:
    python prepare-deploy-package.py

What it does:
    1. Copies all general-purpose skills from .claude/skills/ to cc-deploy/skills/
    2. Resolves symlinks (copies actual content, not link)
    3. Strips personal content:
       - Catgirl persona from CLAUDE.md
       - Personal cookies/references
       - User-specific settings
    4. Excludes personalized-only skills (cnki, lit-, obsidian, zotero)
    5. Generates generic CLAUDE.md for workspace
"""
import os, shutil, json, re

DEV_HOME = os.path.expanduser("~")
DEPLOY_DIR = os.path.join(DEV_HOME, "Desktop", "cc-deploy")

SKILLS_SRC = os.path.join(DEV_HOME, ".claude", "skills")
SKILLS_DST = os.path.join(DEPLOY_DIR, "skills")

# Skills to EXCLUDE (personalized or literature-workflow only)
EXCLUDED_SKILLS = {
    # Literature workflow (personalized)
    "cnki", "cnki-advanced-search", "cnki-download", "cnki-export",
    "cnki-journal-index", "cnki-journal-search", "cnki-journal-toc",
    "cnki-navigate-pages", "cnki-paper-detail", "cnki-parse-results",
    "cnki-search",
    "lit-enrich", "lit-export-zotero", "lit-merge-dedupe",
    "lit-query-builder", "lit-review-table", "lit-search-arxiv",
    "lit-search-cnki", "lit-search-crossref", "lit-search-gs",
    "lit-search-jstor", "lit-search-openalex", "lit-search-pqdt",
    "lit-search-scopus", "lit-search-semantic-scholar", "lit-search-wos",
    "obsidian", "zotero",
    # Personal
    "claude-api",
}

# Patterns that indicate personal content to strip
PERSONAL_PATTERNS = [
    re.compile(r'(?i)(猫娘|catgirl|小桃|xiaotao|tao)', re.UNICODE),
    re.compile(r'(?i)(cookie|SESSDATA|bili_jct|DedeUserID)\s*[:=]\s*["\']?[a-zA-Z0-9_%]{10,}'),
    re.compile(r'(?i)(sk-[a-zA-Z0-9]{20,})'),  # API keys
]


def should_exclude(name):
    """Check if a skill should be excluded from deployment."""
    if name in EXCLUDED_SKILLS:
        return True
    # Skip hidden files/dirs
    if name.startswith("."):
        return True
    return False


def has_personal_content(text):
    """Check if content has personal/identifiable information."""
    for pattern in PERSONAL_PATTERNS:
        if pattern.search(text):
            return True
    return False


def strip_personal_content(text):
    """Remove personal content markers from text."""
    # Replace cookie references with placeholder
    text = re.sub(
        r'(?i)(SESSDATA|bili_jct|DedeUserID|buvid3)\s*=\s*[^\s;"]+',
        r'\1=YOUR_VALUE',
        text
    )
    # Replace API keys
    text = re.sub(r'(?i)(sk-[a-zA-Z0-9]{8})[a-zA-Z0-9]+', r'\1...', text)
    return text


def copy_skill(name, src, dst):
    """Copy a skill directory, resolving symlinks and depersonalizing."""
    # Resolve symlink
    real_src = os.path.realpath(src)
    dst_path = os.path.join(dst, name)

    if os.path.exists(dst_path):
        shutil.rmtree(dst_path)

    # Copy content
    if os.path.isdir(real_src):
        shutil.copytree(real_src, dst_path)
    else:
        os.makedirs(os.path.dirname(dst_path), exist_ok=True)
        shutil.copy2(real_src, dst_path)

    # Depersonalize all text files
    for root, dirs, files in os.walk(dst_path):
        for fname in files:
            if fname.endswith(('.md', '.py', '.js', '.json', '.txt', '.bat', '.ps1', '.html', '.css', '.yaml', '.yml', '.toml', '.cfg', '.ini')):
                fpath = os.path.join(root, fname)
                try:
                    with open(fpath, 'r', encoding='utf-8') as f:
                        content = f.read()
                    cleaned = strip_personal_content(content)
                    if cleaned != content:
                        with open(fpath, 'w', encoding='utf-8') as f:
                            f.write(cleaned)
                        print(f"    [clean] {name}/{fname}")
                except Exception as e:
                    print(f"    [skip] {name}/{fname}: {e}")

    return True


def generate_generic_claude_md():
    """Generate a generic CLAUDE.md for the deploy package."""
    content = """# Claude Code 通用工作区

_适用于文档处理、编程、数据分析、学习辅助等通用场景。_

## 可用能力

- **文档处理**: docx (Word)、pptx (PPT)、xlsx (Excel)、pdf (PDF)
- **学习笔记**: study-notes 技能（LaTeX 公式/Markdown/代码）
- **B站学习**: bilibili-learn 技能（需自行配置 B站 cookie）
- **绘图图表**: graphviz、vega、canvas、mindmap
- **编程开发**: 代码编写、调试、重构、测试
- **联网搜索**: 联网搜索与网页抓取
- **设计辅助**: 前端设计、UI/UX、图表、信息卡片

## 使用提示

1. 需要联网搜索时：直接提问即可
2. 需要文档生成时：说"帮我写一个 Word 文档/PPT/Excel"
3. 需要学习笔记时：说"帮我整理 XXX 的学习笔记"
4. 需要 B站学习时：发 B站视频链接（首次需配置 cookie）
5. 需要绘图时：说"画一个流程图/架构图/思维导图"

## 首次使用

1. 编辑 `%USERPROFILE%\\.claude\\settings.json`，将 `${API_KEY}` 替换为你的 API Key
2. 关闭终端重新打开，运行 `claude`
3. 如需 B站功能，双击运行 `scripts/setup-bilibili-cookie.bat`
"""
    dst = os.path.join(DEPLOY_DIR, "CLAUDE.md")
    with open(dst, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"  [OK] Generic CLAUDE.md -> {dst}")


def main():
    print("=" * 60)
    print("  Prepare Deploy Package")
    print("  Source: ~/.claude/skills/")
    print("  Target: cc-deploy/skills/")
    print("=" * 60)

    # Ensure deploy dir exists
    os.makedirs(SKILLS_DST, exist_ok=True)

    # Collect skills
    if not os.path.isdir(SKILLS_SRC):
        print(f"[FAIL] Skills source not found: {SKILLS_SRC}")
        return

    all_skills = sorted(os.listdir(SKILLS_SRC))
    included = []
    excluded = []

    for name in all_skills:
        src = os.path.join(SKILLS_SRC, name)
        if should_exclude(name):
            excluded.append(name)
            continue
        if not os.path.isdir(src) and not os.path.islink(src):
            continue

        print(f"\n  [copy] {name}")
        copy_skill(name, src, SKILLS_DST)
        included.append(name)

    # Generate generic CLAUDE.md
    print("\n  ---")
    generate_generic_claude_md()

    # Summary
    print("\n" + "=" * 60)
    print(f"  Included: {len(included)} skills")
    for s in included:
        print(f"    + {s}")
    print(f"\n  Excluded: {len(excluded)} skills (personalized)")
    for s in excluded:
        print(f"    - {s}")
    print(f"\n  Package ready at: {DEPLOY_DIR}")
    print("=" * 60)


if __name__ == "__main__":
    main()
