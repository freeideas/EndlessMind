// The news section: deploy/site.py makes /news/ and a page per piece from news/, and deploy/pull_news.py brings a
// piece pushed by NewsDesk to the server and publishes it (deploy/README.md, "News pieces"). Both are run with `uv`.

import assert from "node:assert/strict";
import { join } from "node:path";

const REPO = new URL("..", import.meta.url).pathname;

/** Run a command; its output, or a failed assertion with what it said.
 * @param {string[]} args @param {Deno.CommandOptions} [opts] */
async function run(args, opts = {}) {
  const out = await new Deno.Command(args[0], { args: args.slice(1), stdout: "piped", stderr: "piped", ...opts }).output();
  const text = new TextDecoder().decode(out.stdout), err = new TextDecoder().decode(out.stderr);
  assert.equal(out.code, 0, `${args.join(" ")} failed:\n${text}\n${err}`);
  return text;
}

/** Publish the site from this checkout, with the news read from `news`, into a new folder; the web folder.
 * @param {string} news */
async function publish(news) {
  const web = join(await Deno.makeTempDir(), "endlessmind.com");
  await run(["uv", "run", "-q", join(REPO, "deploy/site.py"), web], { env: { ENDLESSMIND_NEWS_DIR: news } });
  return web;
}

const PIECE = `---
title: Makers <b>ask</b> agents for games
date: 2026-12-08
story: N3
source: The Example Times
source_title: Games made by describing them
source_url: https://example.com/story?a=1&b=2
summary: More people make games by describing them to an AI coding agent.
---

People make a game by **describing** it to an *agent*, as [this story](https://example.com/more) says, not [that one](javascript:alert(1)).

<script>alert(1)</script>

## What changes

- Friends play from a link.
- Nobody installs anything.

> A quote.

# A stray top heading
`;

Deno.test("/news/ lists the pieces newest first, and each piece has its own page", async () => {
  const news = await Deno.makeTempDir();
  await Deno.writeTextFile(join(news, "2026-12-08-makers-ask-agents.md"), PIECE);
  await Deno.writeTextFile(join(news, "2026-12-09-later.md"), "---\ntitle: The later one\ndate: 2026-12-09\nsummary: Newer.\n---\n\nWords.\n");
  await Deno.writeTextFile(join(news, "2026-12-01-no-head.md"), "Only a body.\n");
  await Deno.writeTextFile(join(news, "README.md"), "# not a piece\n");
  await Deno.writeTextFile(join(news, "Bad Name.md"), "---\ntitle: Never shown\n---\n");
  const web = await publish(news);

  const list = await Deno.readTextFile(join(web, "news/index.html"));
  assert.ok(list.startsWith("<!doctype html>"));
  assert.equal(list.match(/<h1>/g)?.length, 1);
  const later = list.indexOf("/news/2026-12-09-later/"), first = list.indexOf("/news/2026-12-08-makers-ask-agents/");
  const last = list.indexOf("/news/2026-12-01-no-head/");
  assert.ok(later > 0 && first > later && last > first, "newest first");
  assert.ok(list.includes("Makers &lt;b&gt;ask&lt;/b&gt; agents for games") && list.includes("8 December 2026"));
  assert.ok(list.includes("More people make games by describing them to an AI coding agent."));
  assert.ok(!list.includes("Never shown") && !list.includes("not a piece"));
  assert.ok(list.includes('<link rel="canonical" href="https://endlessmind.com/news/">'));
  assert.ok(list.includes('"@type": "CollectionPage"'));
  assert.ok(list.includes('<a href="/news/">News</a>'), "the footer links the news");

  const page = await Deno.readTextFile(join(web, "news/2026-12-08-makers-ask-agents/index.html"));
  assert.ok(page.startsWith("<!doctype html>"));
  assert.equal(page.match(/<h1[ >]/g)?.length, 1, "the headline is the only h1");
  assert.ok(page.includes("<h1>Makers &lt;b&gt;ask&lt;/b&gt; agents for games</h1>"));
  assert.ok(page.includes("<title>Makers &lt;b&gt;ask&lt;/b&gt; agents for games | Endless Mind</title>"));
  assert.ok(page.includes('<meta name="description" content="More people make games by describing them to an AI coding agent.">'));
  assert.ok(page.includes('<link rel="canonical" href="https://endlessmind.com/news/2026-12-08-makers-ask-agents/">'));
  assert.ok(page.includes("8 December 2026") && page.includes("By the maker of Endless Mind"));
  assert.ok(page.includes("<strong>describing</strong>") && page.includes("<em>agent</em>"));
  assert.ok(page.includes('<a href="https://example.com/more" rel="noopener">this story</a>'));
  assert.ok(!page.includes('href="javascript') && page.includes("[that one](javascript:alert(1))"), "only http(s) links");
  assert.ok(!page.includes("<script>alert") && page.includes("&lt;script&gt;alert(1)&lt;/script&gt;"), "everything escaped");
  assert.ok(page.includes("<h2>What changes</h2>") && page.includes("<h2>A stray top heading</h2>"));
  assert.ok(page.includes("<ul><li>Friends play from a link.</li>") && page.includes("<blockquote><p>A quote.</p></blockquote>"));
  assert.ok(page.includes('The original story: <a href="https://example.com/story?a=1&amp;b=2" rel="noopener">Games made by describing them</a>, from The Example Times.'));
  assert.ok(page.includes('<p><a href="/">Make a game: copy the sentence on the home page</a></p>'));
  const data = JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1] ?? "{}");
  assert.equal(data["@type"], "NewsArticle");
  assert.equal(data.headline, "Makers <b>ask</b> agents for games");
  assert.equal(data.datePublished, "2026-12-08");
  assert.equal(data.isBasedOn, "https://example.com/story?a=1&b=2");
  assert.equal(data.author.name, "Endless Mind");

  const md = await Deno.readTextFile(join(web, "news/2026-12-08-makers-ask-agents/index.md"));
  assert.ok(md.startsWith("# Makers <b>ask</b> agents for games\n"));
  assert.equal(md.match(/^# /gm)?.length, 1);
  assert.ok(md.includes("[Games made by describing them](https://example.com/story?a=1&b=2)"));
  assert.ok((await Deno.readTextFile(join(web, "news/index.md"))).includes("(https://endlessmind.com/news/2026-12-09-later/)"));

  const bare = await Deno.readTextFile(join(web, "news/2026-12-01-no-head/index.html"));
  assert.ok(bare.includes("<h1>2026-12-01-no-head</h1>") && bare.includes("1 December 2026") && !bare.includes("original story"));
  await assert.rejects(Deno.stat(join(web, "news/readme")));

  const sitemap = await Deno.readTextFile(join(web, "sitemap.xml"));
  assert.ok(sitemap.includes("<loc>https://endlessmind.com/news/</loc><lastmod>2026-12-09</lastmod>"));
  assert.ok(sitemap.includes("<loc>https://endlessmind.com/news/2026-12-08-makers-ask-agents/</loc><lastmod>2026-12-08</lastmod>"));
  assert.match(await Deno.readTextFile(join(web, "news/.published")), /^[0-9a-f]{64}\n$/);
});

Deno.test("with no pieces, /news/ says there is nothing yet", async () => {
  for (const news of [await Deno.makeTempDir(), join(await Deno.makeTempDir(), "missing")]) {
    const web = await publish(news);
    const list = await Deno.readTextFile(join(web, "news/index.html"));
    assert.ok(list.includes("Nothing here yet. The first piece is on its way."));
    assert.ok(!list.includes("news-item"));
  }
});

// deploy/pull_news.py, against throwaway Git repositories: a bare "GitHub", the checkout on the server, and a
// writer's checkout (NewsDesk, or a developer).

/** @param {string} repo @param {...string} args */
const git = (repo, ...args) => run(["git", "-C", repo, ...args]).then((s) => s.trim());

/** Write files (null deletes one), commit and push. @param {string} repo @param {Record<string, string | null>} files */
async function commit(repo, files, message = "change") {
  for (const [name, text] of Object.entries(files)) {
    if (text === null) await Deno.remove(join(repo, name));
    else {
      await Deno.mkdir(join(repo, name, ".."), { recursive: true });
      await Deno.writeTextFile(join(repo, name), text);
    }
  }
  await git(repo, "add", "-A");
  await git(repo, "-c", "user.name=T", "-c", "user.email=t@example.com", "commit", "-q", "--allow-empty", "-m", message);
  await git(repo, "push", "-q", "origin", "main");
}

/** @param {string} from @param {string} to */
async function copyFolder(from, to) {
  await Deno.mkdir(to, { recursive: true });
  for await (const entry of Deno.readDir(from)) {
    if (entry.isDirectory) await copyFolder(join(from, entry.name), join(to, entry.name));
    else if (entry.isFile) await Deno.copyFile(join(from, entry.name), join(to, entry.name));
  }
}

/** The three repositories; with `site`, the first commit holds what deploy/site.py needs, so it can publish. */
async function repos(site = false) {
  const temp = await Deno.makeTempDir();
  const origin = join(temp, "origin.git"), live = join(temp, "live"), writer = join(temp, "writer");
  await run(["git", "init", "-q", "--bare", "-b", "main", origin]);
  await run(["git", "clone", "-q", origin, writer]);
  await git(writer, "checkout", "-q", "-b", "main");
  if (site) {
    for (const folder of ["site", "portal", "specs"]) await copyFolder(join(REPO, folder), join(writer, folder));
    for (const file of ["README.md", "deploy/site.py", "deploy/pull_news.py"]) {
      await Deno.mkdir(join(writer, file, ".."), { recursive: true });
      await Deno.copyFile(join(REPO, file), join(writer, file));
    }
  }
  await commit(writer, { "host/main.js": "v1\n", "news/README.md": "the folder\n" });
  await run(["git", "clone", "-q", origin, live]);
  return { live, writer, web: join(temp, "web", "endlessmind.com") };
}

/** One run of deploy/pull_news.py on the server's checkout; its lines. @param {string} live @param {string[]} more */
const pull = (live, ...more) =>
  run(["uv", "run", "-q", "--script", join(REPO, "deploy/pull_news.py"), "--repo", live, "--no-publish", ...more]);

Deno.test("pull_news: news alone is fast-forwarded", async () => {
  const { live, writer } = await repos();
  assert.equal(await pull(live), "pull_news: up to date, nothing to do\n");
  await commit(writer, { "news/2026-12-08-a.md": "---\ntitle: A\n---\n" });
  await commit(writer, { "news/2026-12-09-b.md": "---\ntitle: B\n---\n" });
  const line = await pull(live);
  assert.ok(line.includes("brought in 2 news file(s)") && line.includes("news/2026-12-09-b.md"), line);
  assert.equal(await git(live, "rev-parse", "HEAD"), await git(writer, "rev-parse", "HEAD"));
});

Deno.test("pull_news: with other changes, only news/ is brought in, and the deploy's pull passes over it", async () => {
  const { live, writer } = await repos();
  const before = await git(live, "rev-parse", "HEAD");
  await commit(writer, { "news/2026-12-08-a.md": "---\ntitle: A\n---\n" });
  await commit(writer, { "host/main.js": "v2\n" });
  const line = await pull(live);
  assert.ok(line.includes("brought in news/ alone") && line.includes("news/2026-12-08-a.md") && line.includes("host/main.js"), line);
  assert.equal(await git(live, "rev-parse", "HEAD"), before);
  assert.equal(await Deno.readTextFile(join(live, "host/main.js")), "v1\n");
  assert.ok((await Deno.stat(join(live, "news/2026-12-08-a.md"))).isFile);
  assert.ok((await pull(live)).includes("no news; nothing done"));
  await git(live, "pull", "-q", "--ff-only");
  assert.equal(await Deno.readTextFile(join(live, "host/main.js")), "v2\n");
  assert.equal(await git(live, "status", "--porcelain"), "");
});

Deno.test("pull_news: a piece taken down goes, even with other changes", async () => {
  const { live, writer } = await repos();
  await commit(writer, { "news/2026-12-08-a.md": "x\n", "host/main.js": "v2\n" });
  await pull(live);
  await commit(writer, { "news/2026-12-08-a.md": null });
  await pull(live);
  await assert.rejects(Deno.stat(join(live, "news/2026-12-08-a.md")));
  assert.ok((await Deno.stat(join(live, "news/README.md"))).isFile);
  await git(live, "pull", "-q", "--ff-only");
  assert.equal(await git(live, "status", "--porcelain"), "");
});

Deno.test("pull_news: a checkout ahead of GitHub is left alone", async () => {
  const { live, writer } = await repos();
  await Deno.writeTextFile(join(live, "local.txt"), "x");
  await git(live, "add", "-A");
  await git(live, "-c", "user.name=T", "-c", "user.email=t@example.com", "commit", "-q", "-m", "local");
  await commit(writer, { "news/2026-12-08-a.md": "x\n" });
  assert.ok((await pull(live)).includes("commits origin/main lacks"));
  await assert.rejects(Deno.stat(join(live, "news/2026-12-08-a.md")));
});

Deno.test("pull_news: a pushed piece is published, a deleted one taken away, and nothing is redone", async () => {
  const { live, writer, web } = await repos(true);
  const step = () =>
    run(["uv", "run", "-q", "--script", join(live, "deploy/pull_news.py"), "--repo", live, "--web", web]);
  assert.ok((await step()).includes("published the news again"), "the first run publishes");
  assert.ok((await Deno.readTextFile(join(web, "news/index.html"))).includes("Nothing here yet"));
  assert.ok((await step()).includes("the published news is current"));
  await commit(writer, { "news/2026-12-08-a.md": "---\ntitle: Piece A\ndate: 2026-12-08\n---\n\nWords.\n" });
  assert.ok((await step()).includes("published the news again"));
  assert.ok((await Deno.readTextFile(join(web, "news/2026-12-08-a/index.html"))).includes("<h1>Piece A</h1>"));
  await commit(writer, { "news/2026-12-08-a.md": null });
  await step();
  await assert.rejects(Deno.stat(join(web, "news/2026-12-08-a")));
  assert.ok((await Deno.readTextFile(join(web, "news/index.html"))).includes("Nothing here yet"));
});

Deno.test("/agents) is the same page as /agents, since YouTube takes the sentence's closing bracket into the link", async () => {
  const web = await publish(await Deno.makeTempDir());
  const agents = await Deno.readTextFile(join(web, "agents/index.html"));
  assert.ok(agents.includes("Are you a person"));
  assert.equal(await Deno.readTextFile(join(web, "agents)/index.html")), agents);
  assert.equal(await Deno.readTextFile(join(web, "agents).md")), await Deno.readTextFile(join(web, "agents.md")));
});
