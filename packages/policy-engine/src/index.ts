import { lstatSync, realpathSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";

export class PolicyError extends Error {}

const DENIED = /(^|[\\/])(\.ssh|\.aws|\.azure|\.kube|\.gnupg|\.env(\.[^\\/]*)?|\.npmrc|\.git-credentials|id_rsa|id_ed25519|shadow|SAM)([\\/]|$)/i;

const present = (p: string) => {
  try { lstatSync(p); return true; } catch { return false; }
};

/** Resolve symlinks on the deepest existing part of a path. Dangling links throw. */
function canonical(path: string): string {
  const tail: string[] = [];
  let head = path;
  while (!present(head) && dirname(head) !== head) {
    tail.unshift(head.slice(dirname(head).length).replace(/^[\\/]/, ""));
    head = dirname(head);
  }
  return join(realpathSync(head), ...tail);
}

export function resolveInside(root: string, requested: string): string {
  if (requested.includes("\0")) throw new PolicyError("path contains a null byte");
  const base = realpathSync(root);
  const target = canonical(resolve(base, requested));
  const rel = relative(base, target);
  if (rel === ".." || rel.startsWith(".." + sep) || isAbsolute(rel))
    throw new PolicyError("path is outside the workspace");
  if (DENIED.test(target)) throw new PolicyError("credential path is blocked");
  return target;
}

const SECRETS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
  /\b(AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{36,}|sk-[A-Za-z0-9_-]{20,})\b/g,
  /((?:password|secret|token|api[_-]?key)["']?\s*[:=]\s*["'])[^"'\n]{6,}/gi,
];

export const redact = (text: string): string =>
  SECRETS.reduce((out, re, i) => out.replace(re, i === 2 ? "$1[REDACTED]" : "[REDACTED]"), text);
