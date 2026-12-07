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
| `/llms.txt`         | What Endless Mind is, for AI readers, with the pages worth reading                        |
| `/robots.txt`       | Lets every reader in, AI readers by name; keeps out only `/go/`                           |
| `/sitemap.xml`      | Written at deploy time: every page, with the day it last changed in Git                   |

`deploy/site.py` also turns every `index.md` in a subfolder into an `index.html` beside it, using the home page's `<nav>` and `<footer>`; the first `#` heading is the title and the first paragraph the description. Those pages use the Markdown that `markdown()` in `deploy/site.py` reads: headings, paragraphs, lists, fenced code, tables and quotes. Each page is also served as Markdown: at its `index.md` address, and at its own address when asked for with `Accept: text/markdown` (a rule in the Caddyfile on ordinarydata).

The look is a poster for a game night: a dark page, one amber accent, loud serif headlines and a paper ticket that holds the sentence to copy. The picture in the first screen (a game at localhost, three friends shut out, then let in by a four-word link) is HTML and CSS, switched by two radio buttons, so it works with scripts off.

Change the home page's `<nav>` and `<footer>` with care: every written page carries them. When the home page's words change, change `index.md` with them.

The EntryPortal has a site of its own, built from [portal/](../portal/README.md).
