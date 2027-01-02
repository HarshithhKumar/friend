import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

test("PWA manifest uses real app icons and same-origin shortcuts", () => {
  const manifest = JSON.parse(readFileSync("public/manifest.json", "utf8"));
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.scope, "/");
  for (const size of [192, 512]) {
    const icon = manifest.icons.find((i: { sizes: string }) => i.sizes === `${size}x${size}`);
    assert.ok(icon);
    const png = readFileSync(`public${icon.src}`);
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
  }
  assert.ok(manifest.shortcuts.every((s: { url: string }) => s.url.startsWith("/") && !s.url.startsWith("//")));
});

test("service worker only caches the generic offline screen and intercepts same-origin GET navigation", async () => {
  const handlers = new Map<string, (event: Record<string, unknown>) => void>();
  const cached: string[] = [];
  const mock = {
    self: { location: { origin: "https://example.test" }, addEventListener: (type: string, cb: (event: Record<string, unknown>) => void) => handlers.set(type, cb), clients: { claim: async () => {} } },
    caches: { open: async () => ({ add: async (r: { url: string }) => { cached.push(r.url); } }), match: async () => new Response("offline") },
    Request: class { constructor(public url: string) {} }, Response, URL,
    fetch: async () => { throw new Error("offline"); },
  };
  vm.runInNewContext(readFileSync("public/sw.js", "utf8"), mock);
  let installed: Promise<unknown> | undefined;
  handlers.get("install")!({ waitUntil: (p: Promise<unknown>) => { installed = p; } });
  await installed;
  assert.deepEqual(cached, ["/offline.html"]);
  const navigation = (url: string, method: string, mode: string) => {
    let response: Promise<Response> | undefined;
    handlers.get("fetch")!({ request: { url, method, mode }, respondWith: (p: Promise<Response>) => { response = p; } });
    return response;
  };
  assert.equal(navigation("https://example.test/api/friend/me", "GET", "cors"), undefined);
  assert.equal(navigation("https://example.test/plans", "POST", "navigate"), undefined);
  assert.equal(navigation("https://other.test/", "GET", "navigate"), undefined);
  assert.equal(await (await navigation("https://example.test/plans", "GET", "navigate"))!.text(), "offline");
  assert.deepEqual(cached, ["/offline.html"]);
});
