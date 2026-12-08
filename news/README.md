# news/: the site's news pieces

One Markdown file per news piece, named `<YYYY-MM-DD>-<slug>.md`, shown at `https://EndlessMind.com/news/<YYYY-MM-DD>-<slug>/` and listed, newest first, at `/news/`. NewsDesk (github.com/freeideas/NewsDesk) writes them: it finds a story that fits, writes a short piece, writes the file here, commits and pushes. On the server `deploy/pull_news.py` brings new pieces in and publishes them within 5 minutes, and takes away a page whose file was deleted ([deploy/README.md](../deploy/README.md#news-pieces)).

Each file starts with a head between two `---` lines (`title`, `date`, `story`, `source`, `source_title`, `source_url`, `summary`), then the body in Markdown: paragraphs, `## ` headings, `- ` lists, `> ` quotes, `**bold**`, `*italic*` and `[links](https://...)`. Anything else shows as plain words, and links go only to http and https addresses. How the pages are made: [site/README.md](../site/README.md). This README is never shown on the site.
