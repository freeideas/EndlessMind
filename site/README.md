# endlessmind.com

The project's website, served as plain files by Caddy on `ordinarydata.com` from `~/domains/endlessmind.com/`. `uv run deploy/site.py` (run in the checkout on ordinarydata after `git pull --ff-only`) copies this folder to the web folder and writes the rest. No `README.md` is published.

| Path                | Page                                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------- |
| `/`                 | Home: `index.html`, hand-written; `index.md` holds the same words for AI readers          |
| `/facts/`, questions | `index.md` in a folder of its own, made into HTML at deploy time (see below)             |
| `/go/`              | Counted links: forward onward, so Caddy logs each press (`specs/marketing.md`)            |
| `/pictures/`        | The pictures, with where each came from in its `README.md`                                |
| `/fonts/`           | Fraunces, the heavy serif of the headlines (SIL Open Font License), served from here      |
| `/agents/`          | Written at deploy time: `agents/template.md` with the README's section for AI agents      |
| `/docs/`            | Written at deploy time from `specs/`                                                      |
| `/news/`            | Written at deploy time from the repository's `news/` folder: the list and a page per piece |
| `/llms.txt`         | What Endless Mind is, for AI readers, with the pages worth reading                        |
| `/llms-full.txt`    | Written at deploy time: `llms.txt`, `/agents/` and the written pages, in one file         |
| `/robots.txt`       | Lets every reader in, AI readers by name; keeps out only `/go/`                           |
| `/sitemap.xml`      | Written at deploy time: every page, with the day it last changed in Git                   |

`deploy/site.py` also turns every `index.md` in a subfolder into an `index.html` beside it, using the home page's `<nav>` and `<footer>`; the first `#` heading is the title and the first paragraph the description. Those pages use the Markdown that `markdown()` in `deploy/site.py` reads: headings, paragraphs, lists, fenced code, tables and quotes. Each page is also served as Markdown: at its `index.md` address, and at its own address when asked for with `Accept: text/markdown` (a rule in the Caddyfile on ordinarydata).

## News

NewsDesk (github.com/freeideas/NewsDesk) writes short news pieces into the repository's top-level `news/` folder, one Markdown file each ([news/README.md](../news/README.md)), and the owner's rule is that they go up without asking. `deploy/site.py` makes `/news/` from them: the list, newest first, with each piece's title, date and summary (or "Nothing here yet. The first piece is on its way."), and a page per piece at `/news/<file name without .md>/`. A piece's page has its headline as the only h1, the date, "By the maker of Endless Mind", the body, "The original story:" naming and linking the source, a link to all news, and a paper card that sends the reader to the home page in the home page's words. Each has a title, a description (the summary), a canonical address, Open Graph tags and schema.org data (`NewsArticle`, or `CollectionPage` for the list), an `index.md` beside it for AI readers, and a line in `sitemap.xml`. The footer and `llms.txt` link `/news/`.

The pieces' words are not ours, so they get a stricter renderer than our own pages (`news_markdown()`): everything is escaped, links go only to http and https addresses, a `#` heading becomes an h2, and only paragraphs, headings, `- ` lists, `> ` quotes, bold, italic and links are read. `deploy/pull_news.py` brings a pushed piece in and publishes it within 5 minutes ([deploy/README.md](../deploy/README.md#news-pieces)). Checked by `tests/news_test.js`.

The look is a poster for a game night: a dark page, one amber accent, loud serif headlines and a paper ticket that holds the sentence to copy. The picture in the first screen (a game at localhost, three friends shut out, then let in by a four-word link) is HTML and CSS, switched by two radio buttons, so it works with scripts off.

Change the home page's `<nav>` and `<footer>` with care: every written page carries them. When the home page's words change, change `index.md` with them.

The EntryPortal has a site of its own, built from [portal/](../portal/README.md).

## Changing how the site looks

Read VidFact's [websites.md](../../VidFact/specs/websites.md) first (github.com/freeideas/VidFact, kept checked out beside this repo). It holds what all our sites have taught us (a 3D scene behind the page, a character that reacts, a page that looks like a real object, the rule that every page stays readable by search engines and AI agents) and tools to call by path:

- `uv run ../../VidFact/tools/web/scroll-record.py ADDRESS OUT_DIR`: screenshots, page weight, speed and errors of any page in a real browser.
- `uv run ../../VidFact/tools/web/design-panel.py --brief "..." A=a.jpg B=b.jpg`: four AI models judge designs, so no person needs a trained eye.
- `npx impeccable detect FILE_OR_ADDRESS`: a free checker for habits that give away an AI-made page.

A lesson learned on this site goes back into that file, so the other sites get it too.
