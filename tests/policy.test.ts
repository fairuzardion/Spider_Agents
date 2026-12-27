import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { redact, resolveInside } from "../packages/policy-engine/src/index.ts";

const base = mkdtempSync(join(tmpdir(), "spider-"));
const root = join(base, "ws");
mkdirSync(root);
mkdirSync(join(base, "outside"));

test("blocks traversal and absolute escapes", () => {
  for (const p of ["../outside", "a/../../outside", base]) assert.throws(() => resolveInside(root, p), /outside/);
});

test("blocks symlink escape, including missing children", () => {
  symlinkSync(join(base, "outside"), join(root, "link"), "junction");
  assert.throws(() => resolveInside(root, "link/new.txt"), /outside/);
});

test("blocks credential files", () => {
  for (const p of [".env", ".ssh/config"]) assert.throws(() => resolveInside(root, p), /credential/);
});

test("allows normal paths and redacts secrets", () => {
  assert.ok(resolveInside(root, "src/new.ts"));
  assert.equal(redact('api_key = "abcdef123456"'), 'api_key = "[REDACTED]"');
});
