const test = require("node:test");
const assert = require("node:assert/strict");
const { existsSync, readFileSync } = require("node:fs");
const { join } = require("node:path");

const docs = join(__dirname, "../docs");
const page = readFileSync(join(docs, "index.html"), "utf8");
const script = readFileSync(join(docs, "site.js"), "utf8");
const links = [...page.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)].map(
  (match) => match[1],
);

test("every link inside the website leads somewhere", () => {
  const ids = new Set(
    [...page.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]),
  );
  for (const link of links) {
    if (/^https:/.test(link)) continue;
    const [file, hash] = link.split("#");
    if (file) assert.ok(existsSync(join(docs, file)), link);
    else assert.ok(ids.has(hash), link);
  }
  // Other pages and the README link to these.
  for (const id of ["demo", "stargazing", "recording", "latency", "questions"])
    assert.ok(ids.has(id), id);
});

test("the website offers the source and no installer that doesn’t exist", () => {
  const { repository } = require("../package.json");
  const source = repository.url.replace(/^git\+/, "");
  assert.ok(page.includes("git clone " + source));
  assert.deepEqual(
    links.filter((link) => link.includes("/releases/download/")),
    [],
  );
});

test("the website loads nothing from other servers", () => {
  const loaded = [
    ...page.matchAll(
      /<(?:script|img|source|track|link rel="stylesheet")[^>]*\s(?:src|href)="([^"]+)"/g,
    ),
  ].map((match) => match[1]);
  assert.ok(loaded.length > 5);
  for (const file of loaded) assert.doesNotMatch(file, /^(?:https?:)?\/\//);
  for (const file of ["site.css", "site.js"])
    assert.doesNotMatch(
      readFileSync(join(docs, file), "utf8"),
      /https?:|fetch\(|XMLHttpRequest|sendBeacon/,
    );
});

test("the website's script names each function once", () => {
  const names = [...script.matchAll(/^(?:async )?function (\w+)/gm)].map(
    ([, name]) => name,
  );
  assert.deepEqual(names, [...new Set(names)]);
});
