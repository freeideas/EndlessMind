#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Publish endlessmind.com: copy site/ to the web folder, write docs/ from specs/, write /agents from the
README's section for AI agents, turn every Markdown page under site/ into HTML, and write sitemap.xml; and
publish portal.endlessmind.com, the EntryPortal's own site, from portal/ to the folder beside it.

Run in the checkout on ordinarydata after `git pull --ff-only`. Usage: uv run deploy/site.py [web folder]
With --portal-only, it publishes portal.endlessmind.com alone, leaving endlessmind.com as it is.
"""
import datetime, html, re, shutil, subprocess, sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
PORTAL_ONLY = "--portal-only" in sys.argv
ARGS = [arg for arg in sys.argv[1:] if arg != "--portal-only"]
TARGET = Path(ARGS[0] if ARGS else Path.home() / "domains" / "endlessmind.com")
PORTAL_TARGET = TARGET.with_name("portal.endlessmind.com")
GITHUB = "https://github.com/freeideas/EndlessMind/blob/main/"
SITE = "https://endlessmind.com/"
AGENTS_HEADING = "## AI agents making a game for someone"
# Folder notes and the /agents template are for people changing the site, not for visitors.
NOT_PUBLISHED = ("README.md", "template.md")
# How visits are counted is for the people running the site, not part of the design or the protocol.
DOCS_NOT_PUBLISHED = ("marketing.md",)


def outside_links(text: str, depth: int) -> str:
    """Point links that leave specs/ at GitHub, since only specs/ is served."""
    up = "../" * (depth + 1)
    return re.sub(r"\]\(" + re.escape(up) + r"([^)]*)\)", lambda m: f"]({GITHUB}{m.group(1)})", text)


def repo_links(text: str) -> str:
    """Point the README's relative links at GitHub, since the README is not served."""
    return re.sub(r"\]\((?!https?:|#|/)([^)]*)\)", lambda m: f"]({GITHUB}{m.group(1)})", text)


def inline(text: str) -> str:
    """Markdown inside a line: `code`, **bold**, [links](address). Everything else is escaped."""
    out, pos = [], 0
    for m in re.finditer(r"`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)", text):
        out.append(html.escape(text[pos:m.start()], quote=False))
        if m.group(1) is not None:
            out.append(f"<code>{html.escape(m.group(1), quote=False)}</code>")
        elif m.group(2) is not None:
            out.append(f"<strong>{inline(m.group(2))}</strong>")
        else:
            out.append(f'<a href="{html.escape(m.group(4))}">{inline(m.group(3))}</a>')
        pos = m.end()
    out.append(html.escape(text[pos:], quote=False))
    return "".join(out)


def slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", re.sub(r"[`*]|\[|\]\([^)]*\)", "", text).lower()).strip("-")


def markdown(text: str) -> str:
    """The Markdown our pages use: headings, paragraphs, lists (with indented lines and code under an
    item), fenced code, tables and > quotes. Not a full Markdown: keep pages to these."""
    lines, out, i = text.splitlines(), [], 0
    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
        elif line.startswith("```"):
            j = i + 1
            while j < len(lines) and not lines[j].startswith("```"):
                j += 1
            out.append("<pre><code>" + html.escape("\n".join(lines[i + 1:j]), quote=False) + "</code></pre>")
            i = j + 1
        elif m := re.match(r"(#{1,4}) (.*)", line):
            n, words = len(m.group(1)), m.group(2).strip()
            out.append(f'<h{n} id="{slug(words)}">{inline(words)}</h{n}>')
            i += 1
        elif line.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-+:?", c) for c in cells):
                    rows.append(cells)
                i += 1
            head, *body = rows
            out.append("<table><thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in head) + "</tr></thead><tbody>"
                       + "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in body)
                       + "</tbody></table>")
        elif re.match(r"(\d+\.|-) ", line):
            ordered = line[0].isdigit()
            items = []
            while i < len(lines):
                if re.match(r"(\d+\.|-) ", lines[i]):
                    items.append([re.sub(r"^(\d+\.|-) ", "", lines[i])])
                elif lines[i].startswith("   ") or (not lines[i].strip() and i + 1 < len(lines)
                                                     and lines[i + 1].startswith("   ")):
                    items[-1].append(lines[i][3:])
                else:
                    break
                i += 1
            tag = "ol" if ordered else "ul"
            parts = []
            for item in items:
                body = markdown("\n".join(item))
                if body.count("<p>") == 1 and body.startswith("<p>"):
                    body = body[3:].replace("</p>", "", 1)
                parts.append(f"<li>{body}</li>")
            out.append(f"<{tag}>" + "".join(parts) + f"</{tag}>")
        elif line.startswith("> "):
            quote = []
            while i < len(lines) and lines[i].startswith("> "):
                quote.append(lines[i][2:])
                i += 1
            out.append(f"<blockquote>{markdown(chr(10).join(quote))}</blockquote>")
        else:
            para = []
            while i < len(lines) and lines[i].strip() and not re.match(r"(#{1,4} |```|\||(\d+\.|-) |> )", lines[i]):
                para.append(lines[i].strip())
                i += 1
            out.append(f"<p>{inline(' '.join(para))}</p>")
    return "\n".join(out)


def page(home: str, path: str, md_path: str, text: str) -> str:
    """One page from its Markdown: the first heading is its title, the first paragraph its description."""
    nav = re.search(r"<nav[ >].*?</nav>", home, re.S).group(0)
    footer = re.search(r"<footer[ >].*?</footer>", home, re.S).group(0)
    title = next(line[2:].strip() for line in text.splitlines() if line.startswith("# "))
    first = next(p for p in re.split(r"\n\s*\n", text) if p.strip() and not p.lstrip().startswith(("#", "|", "-", "```")))
    description = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", inline(first.strip()))).strip()
    description = html.unescape(description)
    if len(description) > 200:
        description = description[:197].rsplit(" ", 1)[0] + "..."
    plain_title = re.sub(r"[`*]", "", title)
    return (
        '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        f"<title>{html.escape(plain_title)} | Endless Mind</title>\n"
        f'<meta name="description" content="{html.escape(description)}">\n'
        f'<link rel="canonical" href="{SITE}{path}">\n'
        f'<link rel="alternate" type="text/markdown" href="/{md_path}">\n'
        f'<meta property="og:title" content="{html.escape(plain_title)}">\n'
        f'<meta property="og:description" content="{html.escape(description)}">\n'
        f'<meta property="og:url" content="{SITE}{path}">\n<meta property="og:type" content="article">\n'
        f'<meta property="og:image" content="{SITE}pictures/share.jpg">\n'
        '<meta name="twitter:card" content="summary_large_image">\n'
        '<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n'
        '<link rel="stylesheet" href="/style.css"></head><body>\n'
        f'{nav}\n<main class="page">\n{markdown(text)}\n</main>\n{footer}\n</body></html>\n'
    )


def agents_markdown() -> str:
    """/agents: the template in site/agents/, with the README's section for AI agents in place of {{README}}."""
    readme = (REPO / "README.md").read_text(encoding="utf-8")
    start = readme.index(AGENTS_HEADING) + len(AGENTS_HEADING)
    end = readme.find("\n## ", start)
    section = repo_links(readme[start:end if end > 0 else None]).strip()
    template = (REPO / "site" / "agents" / "template.md").read_text(encoding="utf-8")
    return template.replace("{{README}}", section)


def last_changed(*paths: Path) -> str:
    """The day any of these files last changed in Git, or today if Git does not know them."""
    try:
        day = subprocess.run(["git", "log", "-1", "--format=%cs", "--", *map(str, paths)], cwd=REPO,
                             capture_output=True, text=True, check=True).stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        day = ""
    return day or datetime.date.today().isoformat()


def publish_portal() -> None:
    """portal.endlessmind.com: portal/ as it is, without its README."""
    portal = PORTAL_TARGET.with_name(PORTAL_TARGET.name + ".new")
    shutil.rmtree(portal, ignore_errors=True)
    shutil.copytree(REPO / "portal", portal, ignore=shutil.ignore_patterns("README.md"))
    swap(portal, PORTAL_TARGET)
    print(f"Published {PORTAL_TARGET}")


def main() -> None:
    if PORTAL_ONLY:
        return publish_portal()
    staging = TARGET.with_name(TARGET.name + ".new")
    shutil.rmtree(staging, ignore_errors=True)
    shutil.copytree(REPO / "site", staging, ignore=shutil.ignore_patterns(*NOT_PUBLISHED))
    home = (REPO / "site" / "index.html").read_text(encoding="utf-8")
    pages = [("", (REPO / "site" / "index.html", REPO / "site" / "index.md"))]  # (address, source files) for the sitemap

    # /agents, from the README, as HTML and as Markdown (/agents.md and /agents/index.md).
    agents = agents_markdown()
    (staging / "agents").mkdir(exist_ok=True)
    for name in ("agents.md", "agents/index.md"):
        (staging / name).write_text(agents, encoding="utf-8")
    (staging / "agents" / "index.html").write_text(page(home, "agents/", "agents.md", agents), encoding="utf-8")
    pages.append(("agents/", (REPO / "README.md", REPO / "site" / "agents" / "template.md")))

    # Every other page written in Markdown: site/<folder>/index.md becomes <folder>/index.html.
    for source in sorted((REPO / "site").rglob("index.md")):
        folder = source.parent.relative_to(REPO / "site")
        if folder == Path(".") or folder.parts[0] in ("agents", "go"):
            continue
        address = folder.as_posix() + "/"
        text = source.read_text(encoding="utf-8")
        (staging / folder / "index.html").write_text(page(home, address, address + "index.md", text), encoding="utf-8")
        pages.append((address, (source,)))

    # docs/, from specs/.
    docs = staging / "docs"
    rows = []
    for source in sorted((REPO / "specs").rglob("*")):
        if source.is_dir() or source.name in DOCS_NOT_PUBLISHED:
            continue
        relative = source.relative_to(REPO / "specs")
        target = docs / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        if source.suffix == ".md":
            text = outside_links(source.read_text(encoding="utf-8"), len(relative.parts) - 1)
            target.write_text(text, encoding="utf-8")
            title = next((line[2:].strip() for line in text.splitlines() if line.startswith("# ")), relative.stem)
            rows.append(f"- [{title}]({relative.as_posix()}) `{relative.as_posix()}`")
            pages.append(("docs/" + relative.as_posix(), (source,)))
        else:
            shutil.copy2(source, target)
    docs_md = "# Docs\n\nThe design and the protocol of Endless Mind, as plain Markdown, free to copy (CC0).\n\n" + "\n".join(rows) + "\n"
    (docs / "index.md").write_text(docs_md, encoding="utf-8")
    (docs / "index.html").write_text(page(home, "docs/", "docs/index.md", docs_md), encoding="utf-8")
    pages.insert(2, ("docs/", (REPO / "specs",)))

    (staging / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{SITE}{address}</loc><lastmod>{last_changed(*source)}</lastmod></url>\n"
                  for address, source in pages)
        + "</urlset>\n", encoding="utf-8")

    swap(staging, TARGET)
    print(f"Published {TARGET} ({len(pages)} pages, {len(rows)} docs)")
    publish_portal()


def swap(staging: Path, target: Path) -> None:
    """Replace target with staging, leaving no moment with neither."""
    old = target.with_name(target.name + ".old")
    shutil.rmtree(old, ignore_errors=True)
    if target.exists():
        target.rename(old)
    staging.rename(target)
    shutil.rmtree(old, ignore_errors=True)


if __name__ == "__main__":
    main()
