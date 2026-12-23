#!/usr/bin/env node
/**
 * Verifies that every language has exactly the same translation keys as English,
 * that arrays have the same length, that {{placeholders}} are preserved and that
 * no value is empty. Usage: node scripts/check-i18n.mjs [languageCode]
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..", "public", "locales");
const reference = "en";
const namespaces = readdirSync(join(root, reference)).filter((file) =>
  file.endsWith(".json"),
);
const only = process.argv[2];
const languages = readdirSync(root).filter(
  (lang) => lang !== reference && (!only || lang === only),
);

const placeholderPattern = /{{\s*[\w.]+\s*}}/g;

function flatten(value, prefix = "", out = new Map()) {
  if (Array.isArray(value)) {
    out.set(`${prefix}[]`, value.length);
    value.forEach((item, index) => flatten(item, `${prefix}[${index}]`, out));
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      flatten(child, prefix ? `${prefix}.${key}` : key, out);
    }
  } else {
    out.set(prefix, value);
  }
  return out;
}

let problems = 0;
function report(message) {
  problems += 1;
  console.error(`  ✗ ${message}`);
}

for (const lang of languages) {
  console.log(`• ${lang}`);
  for (const ns of namespaces) {
    const file = join(root, lang, ns);
    if (!existsSync(file)) {
      report(`${lang}/${ns} is missing`);
      continue;
    }
    let target;
    try {
      target = JSON.parse(readFileSync(file, "utf8"));
    } catch (error) {
      report(`${lang}/${ns} is not valid JSON: ${error.message}`);
      continue;
    }
    const source = flatten(JSON.parse(readFileSync(join(root, reference, ns), "utf8")));
    const translated = flatten(target);
    for (const [key, value] of source) {
      if (!translated.has(key)) {
        report(`${lang}/${ns}: missing key "${key}"`);
        continue;
      }
      const other = translated.get(key);
      if (key.endsWith("[]")) {
        if (other !== value) report(`${lang}/${ns}: array "${key}" has ${other} items, expected ${value}`);
        continue;
      }
      if (typeof other !== "string" || other.trim() === "") {
        report(`${lang}/${ns}: empty value for "${key}"`);
        continue;
      }
      const expected = (String(value).match(placeholderPattern) ?? []).map((p) => p.replace(/\s/g, "")).sort();
      const actual = (other.match(placeholderPattern) ?? []).map((p) => p.replace(/\s/g, "")).sort();
      if (expected.join() !== actual.join()) {
        report(`${lang}/${ns}: placeholders differ for "${key}" (expected ${expected.join(" ") || "none"})`);
      }
    }
    for (const key of translated.keys()) {
      if (!source.has(key)) report(`${lang}/${ns}: unexpected key "${key}"`);
    }
  }
}

if (problems > 0) {
  console.error(`\n${problems} translation problem(s) found.`);
  process.exit(1);
}
console.log(`\nAll ${languages.length} language(s) match the English reference (${namespaces.length} namespaces).`);
