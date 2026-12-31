#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Publish endlessmind.com: copy site/ to the web folder, write docs/ from specs/, write /agents from the
README's section for AI agents, turn every Markdown page under site/ into HTML, write news/ from the pieces in the
repository's news/ folder (ENDLESSMIND_NEWS_DIR, if set, names another), and write sitemap.xml; and
publish portal.endlessmind.com, the EntryPortal's own site, from portal/ to the folder beside it.

Run in the checkout on ordinarydata after `git pull --ff-only`. Usage: uv run deploy/site.py [web folder]
With --portal-only, it publishes portal.endlessmind.com alone, leaving endlessmind.com as it is.
"""
import datetime, hashlib, html, json, os, re, shutil, subprocess, sys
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
DOCS_NOT_PUBLISHED = ("marketing.md", "care.md")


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


def frame(home: str, path: str, md_path: str, title: str, description: str, main: str, kind: str = "article",
          data: dict | None = None) -> str:
    """A whole page around `main` (HTML): the head with its tags, and the home page's <nav> and <footer>."""
    nav = re.search(r"<nav[ >].*?</nav>", home, re.S).group(0)
    footer = re.search(r"<footer[ >].*?</footer>", home, re.S).group(0)
    ld = ""
    if data:
        ld = ('<script type="application/ld+json">' + json.dumps(data, ensure_ascii=True).replace("<", "\\u003c")
              .replace(">", "\\u003e").replace("&", "\\u0026") + "</script>\n")
    return (
        '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        f"<title>{html.escape(title)} | Endless Mind</title>\n"
        f'<meta name="description" content="{html.escape(description)}">\n'
        f'<link rel="canonical" href="{SITE}{path}">\n'
        f'<link rel="alternate" type="text/markdown" href="/{md_path}">\n'
        f'<meta property="og:title" content="{html.escape(title)}">\n'
        f'<meta property="og:description" content="{html.escape(description)}">\n'
        f'<meta property="og:url" content="{SITE}{path}">\n<meta property="og:type" content="{kind}">\n'
        f'<meta property="og:image" content="{SITE}pictures/share.jpg">\n'
        '<meta name="twitter:card" content="summary_large_image">\n'
        f"{ld}"
        '<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n'
        '<link rel="stylesheet" href="/style.css"></head><body>\n'
        f'{nav}\n<main class="page">\n{main}\n</main>\n{footer}\n</body></html>\n'
    )


def page(home: str, path: str, md_path: str, text: str) -> str:
    """One page from its Markdown: the first heading is its title, the first paragraph its description."""
    title = next(line[2:].strip() for line in text.splitlines() if line.startswith("# "))
    first = next(p for p in re.split(r"\n\s*\n", text) if p.strip() and not p.lstrip().startswith(("#", "|", "-", "```")))
    description = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", inline(first.strip()))).strip()
    description = html.unescape(description)
    if len(description) > 200:
        description = description[:197].rsplit(" ", 1)[0] + "..."
    plain_title = re.sub(r"[`*]", "", title)
    return frame(home, path, md_path, plain_title, description, markdown(text))


def agents_markdown() -> str:
    """/agents: the template in site/agents/, with the README's section for AI agents in place of {{README}}."""
    readme = (REPO / "README.md").read_text(encoding="utf-8")
    start = readme.index(AGENTS_HEADING) + len(AGENTS_HEADING)
    end = readme.find("\n## ", start)
    section = repo_links(readme[start:end if end > 0 else None]).strip()
    template = (REPO / "site" / "agents" / "template.md").read_text(encoding="utf-8")
    return template.replace("{{README}}", section)


# News pieces: one Markdown file each in news/ at the top of the repository, written by NewsDesk
# (news/README.md, site/README.md). Their words are not ours, so they get a stricter renderer than our own pages.
NEWS_NAME = re.compile(r"[a-z0-9][a-z0-9-]{0,150}")
NEWS_FIELDS = ("title", "date", "story", "source", "source_title", "source_url", "summary")
NEWS_LINK = re.compile(r"\[([^\]\n]+)\]\((https?://[^\s()<>\"]+)\)")
NEWS_BOLD = re.compile(r"\*\*(?=\S)(.+?)(?<=\S)\*\*")
NEWS_ITALIC = re.compile(r"(?<![*\w])\*(?=[^\s*])(.+?)(?<=[^\s*])\*(?![*\w])")
NEWS_HEADING = re.compile(r"^(#{1,6})\s+(.*?)\s*#*\s*$")
NEWS_ITEM = re.compile(r"^[-*]\s+")
NEWS_LEDE = "Short news pieces on games, AI coding agents and the people who make games with them, by the maker of Endless Mind."
NEWS_EMPTY = "Nothing here yet. The first piece is on its way."
NEWS_BYLINE = "By the maker of Endless Mind"
NEWS_CLOSE = ("If you can describe a game, you can make it. Tonight.",
              "Paste one sentence into your AI coding agent and send your friends the link. Free. No account. "
              "Your friends install nothing.",
              "Make a game: copy the sentence on the home page")
# The fingerprint of the news/ files a publish was made from, beside the pages (a dot name, so Caddy never serves
# it). deploy/pull_news.py publishes again when news/ no longer matches it.
NEWS_STAMP = ".published"


def news_folder() -> Path:
    return Path(os.environ.get("ENDLESSMIND_NEWS_DIR") or REPO / "news")


def news_fingerprint(folder: Path) -> str:
    """One SHA-256 over every piece's name and bytes: changes when a piece is added, changed or taken away."""
    digest = hashlib.sha256()
    for file in sorted(folder.glob("*.md")) if folder.is_dir() else []:
        digest.update(file.name.encode() + b"\0" + file.read_bytes() + b"\0")
    return digest.hexdigest()


def news_inline(text: str) -> str:
    """One line of a piece as safe HTML: everything escaped, then **bold**, *italic* and links to http(s) only."""
    emphasis = lambda s: NEWS_ITALIC.sub(r"<em>\1</em>", NEWS_BOLD.sub(r"<strong>\1</strong>", s))
    out, last = [], 0
    for m in NEWS_LINK.finditer(text):
        out.append(emphasis(html.escape(text[last:m.start()], quote=False)))
        out.append(f'<a href="{html.escape(m.group(2), quote=True)}" rel="noopener">'
                   f"{emphasis(html.escape(m.group(1), quote=False))}</a>")
        last = m.end()
    out.append(emphasis(html.escape(text[last:], quote=False)))
    return "".join(out)


def news_markdown(text: str) -> str:
    """A piece's body as safe HTML: paragraphs, headings (never h1: the headline is the page's one h1), "- " lists and
    "> " quotes. Anything else shows as plain words."""
    blocks, current = [], []
    for raw in text.replace("\r\n", "\n").split("\n"):
        line = raw.strip()
        if not line:
            if current:
                blocks.append(current)
            current = []
        elif NEWS_HEADING.match(line):
            if current:
                blocks.append(current)
            blocks.append([line])
            current = []
        elif NEWS_ITEM.match(line) and current and not all(NEWS_ITEM.match(c) for c in current):
            blocks.append(current)
            current = [line]
        else:
            current.append(line)
    if current:
        blocks.append(current)
    out = []
    for lines in blocks:
        if len(lines) == 1 and (h := NEWS_HEADING.match(lines[0])):
            level = min(6, max(2, len(h.group(1))))
            out.append(f"<h{level}>{news_inline(h.group(2))}</h{level}>")
        elif all(NEWS_ITEM.match(line) for line in lines):
            out.append("<ul>" + "".join(f"<li>{news_inline(NEWS_ITEM.sub('', line))}</li>" for line in lines) + "</ul>")
        elif all(line.startswith(">") for line in lines):
            out.append(f"<blockquote><p>{news_inline(' '.join(line[1:].strip() for line in lines))}</p></blockquote>")
        else:
            out.append(f"<p>{news_inline(' '.join(lines))}</p>")
    return "\n".join(out)


def news_read(file: Path) -> dict | None:
    """One piece: the head's fields between two "---" lines, the body, its name and its day; None if its name is not
    plain lowercase letters, digits and hyphens. A file without a head is titled by its name."""
    name = file.stem
    if file.suffix != ".md" or not NEWS_NAME.fullmatch(name) or name == "readme":
        return None
    try:
        text = file.read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        return None
    head, body = {}, text
    lines = text.replace("\r\n", "\n").split("\n")
    if lines and lines[0].strip() == "---":
        for n, line in enumerate(lines[1:], 1):
            if line.strip() == "---":
                body = "\n".join(lines[n + 1:])
                break
            key, sep, value = line.partition(":")
            if sep and key.strip() in NEWS_FIELDS:
                head[key.strip()] = value.strip()
        else:
            head = {}
    day = None
    for value in (head.get("date", ""), name[:10]):
        try:
            day = datetime.date.fromisoformat(value)
            break
        except ValueError:
            continue
    return {**head, "name": name, "body": body.strip(), "day": day, "title": head.get("title") or name}


def news_pieces(folder: Path) -> list[dict]:
    """Every piece, newest first (by date, then name)."""
    found = [p for f in (folder.iterdir() if folder.is_dir() else []) if f.is_file() and (p := news_read(f))]
    return sorted(found, key=lambda p: (p["day"] or datetime.date.min, p["name"]), reverse=True)


def news_day(day: datetime.date | None) -> str:
    return f"{day.day} {day:%B %Y}" if day else ""


def news_list(home: str, pieces: list[dict]) -> tuple[str, str]:
    """/news/ as (HTML, Markdown)."""
    e = lambda s: html.escape(s, quote=False)
    if pieces:
        items = "\n".join(
            f'<article class="news-item"><h2><a href="/news/{p["name"]}/">{e(p["title"])}</a></h2>'
            + (f'<p class="muted"><time datetime="{p["day"].isoformat()}">{news_day(p["day"])}</time></p>' if p["day"] else "")
            + (f'<p>{e(p["summary"])}</p>' if p.get("summary") else "") + "</article>" for p in pieces)
        md_items = "\n\n".join(
            f'## [{p["title"]}]({SITE}news/{p["name"]}/)\n\n' + "\n\n".join(
                x for x in (news_day(p["day"]), p.get("summary", "")) if x) for p in pieces)
    else:
        items = f'<p class="muted">{e(NEWS_EMPTY)}</p>'
        md_items = NEWS_EMPTY
    main = f'<h1>News</h1>\n<p>{e(NEWS_LEDE)}</p>\n<div class="news">\n{items}\n</div>'
    data = {"@context": "https://schema.org", "@type": "CollectionPage", "name": "News | Endless Mind",
            "url": f"{SITE}news/", "description": NEWS_LEDE,
            "isPartOf": {"@type": "WebSite", "name": "Endless Mind", "url": SITE}}
    page_html = frame(home, "news/", "news/index.md", "News", NEWS_LEDE, main, "website", data)
    return page_html, f"# News\n\n{NEWS_LEDE}\n\n{md_items}\n"


def news_piece(home: str, p: dict) -> tuple[str, str]:
    """/news/<name>/ as (HTML, Markdown)."""
    e = lambda s: html.escape(s, quote=False)
    address = f"news/{p['name']}/"
    summary = p.get("summary") or p["title"]
    when = (f'<p class="muted"><time datetime="{p["day"].isoformat()}">{news_day(p["day"])}</time>'
            f" <span>/</span> {e(NEWS_BYLINE)}</p>") if p["day"] else f'<p class="muted">{e(NEWS_BYLINE)}</p>'
    url, source, md_source = p.get("source_url", ""), "", ""
    if re.fullmatch(r"https?://[^\s<>\"]+", url):
        what = p.get("source_title") or url
        source = (f'<p class="news-source">The original story: <a href="{html.escape(url, quote=True)}" rel="noopener">'
                  f"{e(what)}</a>" + (f", from {e(p['source'])}" if p.get("source") else "") + ".</p>")
        md_source = f"The original story: [{what}]({url})" + (f", from {p['source']}" if p.get("source") else "") + "."
    close_h, close_t, close_link = NEWS_CLOSE
    main = (f'<article class="news-piece">\n<h1>{e(p["title"])}</h1>\n{when}\n{news_markdown(p["body"])}\n{source}\n'
            f'<p><a href="/news/">All news</a></p>\n</article>\n'
            f'<aside class="news-close"><p class="news-close-h">{e(close_h)}</p><p>{e(close_t)}</p>'
            f'<p><a href="/">{e(close_link)}</a></p></aside>')
    org = {"@type": "Organization", "name": "Endless Mind", "url": SITE}
    data = {"@context": "https://schema.org", "@type": "NewsArticle", "headline": p["title"][:110],
            "description": summary, "url": SITE + address, "mainEntityOfPage": SITE + address,
            "author": org, "publisher": org, "image": f"{SITE}pictures/share.jpg"}
    if p["day"]:
        data["datePublished"] = data["dateModified"] = p["day"].isoformat()
    if source:
        data["isBasedOn"] = url
    page_html = frame(home, address, address + "index.md", p["title"], summary, main, "article", data)
    md = "\n\n".join(x for x in (f"# {p['title']}", " / ".join(x for x in (news_day(p["day"]), NEWS_BYLINE) if x),
                                 re.sub(r"(?m)^# ", "## ", p["body"]), md_source, f"[All news]({SITE}news/)",
                                 f"{close_h} {close_t} [{close_link}]({SITE})") if x)
    return page_html, md + "\n"


def publish_news(home: str, staging: Path) -> list[tuple[str, str]]:
    """Write /news/ and a page per piece into staging, as HTML and Markdown; (address, day) for the sitemap."""
    folder = news_folder()
    pieces = news_pieces(folder)
    out = staging / "news"
    out.mkdir(exist_ok=True)
    list_html, list_md = news_list(home, pieces)
    (out / "index.html").write_text(list_html, encoding="utf-8")
    (out / "index.md").write_text(list_md, encoding="utf-8")
    for p in pieces:
        (out / p["name"]).mkdir()
        piece_html, piece_md = news_piece(home, p)
        (out / p["name"] / "index.html").write_text(piece_html, encoding="utf-8")
        (out / p["name"] / "index.md").write_text(piece_md, encoding="utf-8")
    (out / NEWS_STAMP).write_text(news_fingerprint(folder) + "\n", encoding="utf-8")
    today = datetime.date.today().isoformat()
    newest = next((p["day"].isoformat() for p in pieces if p["day"]), today)
    return [("news/", newest)] + [(f"news/{p['name']}/", p["day"].isoformat() if p["day"] else today) for p in pieces]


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
    pages = [("", (REPO / "site" / "index.html", REPO / "site" / "index.md"))]  # (address, source files or day) for the sitemap

    # /agents, from the README, as HTML and as Markdown (/agents.md and /agents/index.md).
    agents = agents_markdown()
    (staging / "agents").mkdir(exist_ok=True)
    for name in ("agents.md", "agents/index.md"):
        (staging / name).write_text(agents, encoding="utf-8")
    (staging / "agents" / "index.html").write_text(page(home, "agents/", "agents.md", agents), encoding="utf-8")
    pages.append(("agents/", (REPO / "README.md", REPO / "site" / "agents" / "template.md")))
    # The sentence to paste holds "(https://EndlessMind.com/agents)", and YouTube's app takes the closing bracket into
    # the link; programs reading Markdown do the same with a closing backtick. So /agents) and /agents` are the same page.
    for mark in (")", "`"):
        shutil.copytree(staging / "agents", staging / f"agents{mark}")
        shutil.copy2(staging / "agents.md", staging / f"agents{mark}.md")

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

    # /llms-full.txt, which AI readers ask for: llms.txt, then the agents' page and every written page in full.
    written = [folder.parent for folder in sorted((REPO / "site").rglob("index.md")) if folder.parent.name not in ("site", "agents", "privacy")]
    (staging / "llms-full.txt").write_text("\n\n---\n\n".join(
        [(REPO / "site" / "llms.txt").read_text(encoding="utf-8").strip(), f"Source: {SITE}agents/\n\n{agents.strip()}"]
        + [f"Source: {SITE}{folder.relative_to(REPO / 'site').as_posix()}/\n\n" + (folder / "index.md").read_text(encoding="utf-8").strip()
           for folder in written]) + "\n", encoding="utf-8")

    # news/, from the pieces in news/ at the top of the repository.
    pages += publish_news(home, staging)

    (staging / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{SITE}{address}</loc><lastmod>"
                  f"{source if isinstance(source, str) else last_changed(*source)}</lastmod></url>\n"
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
