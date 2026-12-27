import { globSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { readFragments, renderRegistry } from "../scripts/build-registry.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (path) => readFileSync(resolve(root, path), "utf8");
const files = (pattern) => globSync(pattern, { cwd: root }).map((path) => path.replaceAll("\\", "/"));

const items = readFragments();
const ownerOf = new Map(items.flatMap((item) => item.files.map((path) => [path, item.name])));
const packageJson = JSON.parse(read("package.json"));

/** The modules a source file imports: static, type-only, re-exported and dynamic. */
const importsOf = (path) =>
  [...read(path).matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["']([^"']+)["']/g)].map((match) => match[1]);

/** Resolves a relative import to a path in the repo. */
function resolveImport(from, specifier) {
  const base = resolve(root, dirname(from), specifier).slice(root.length + 1).replaceAll("\\", "/");
  return [base, `${base}.ts`, `${base}.tsx`].find((path) => ownerOf.has(path)) ?? base;
}

const packageName = (specifier) =>
  specifier.split("/").slice(0, specifier.startsWith("@") ? 2 : 1).join("/");

const isClient = (path) => read(path).startsWith('"use client";');

/** Why a file only works in the browser half of a React Server Components app, or undefined when a server can run it. */
function clientReason(path) {
  const code = read(path).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "");
  if (/\buse[A-Z]\w*[<(]/.test(code)) return "calls a hook";
  if (/\son[A-Z]\w*=\{/.test(code)) return "sets an event handler";
  if (/<Field\b/.test(code)) return "hands Field a function";
  // only components survive the way from a client file to a server file, plain values do not
  for (const [, names, specifier] of code.matchAll(/import \{([^}]*)\} from "(\.[^"]+)"/g)) {
    const value = names.split(",").map((name) => name.trim()).find((name) => /^[a-z]/.test(name) && !name.startsWith("type "));
    if (value && isClient(resolveImport(path, specifier))) return `reads ${value} of a client file`;
  }
}

describe("registry", () => {
  it("registry.json is up to date: run `npm run registry:assemble`", () => {
    expect(read("registry.json")).toBe(renderRegistry());
  });

  it("names the parts an item needs by their address on GitHub, so an app installs them without a server", () => {
    const button = JSON.parse(renderRegistry()).items.find((item) => item.name === "button");
    expect(button.registryDependencies).toContain("enesoglu/enesoglu-ui/tokens");
    expect(renderRegistry()).not.toContain('"@enesoglu/');
  });

  it("holds every file of the library exactly once", () => {
    const listed = items.flatMap((item) => item.files);
    expect(listed.filter((path, index) => listed.indexOf(path) !== index)).toEqual([]);
    const source = files("src/{ui,brand,lib,fonts}/**/*.{ts,tsx,css}");
    expect(source.filter((path) => !ownerOf.has(path))).toEqual([]);
  });

  it('starts what needs the browser with "use client", for server pages such as those of Next.js', () => {
    const parts = files("src/{ui,brand}/*.tsx");
    const missing = parts.filter((path) => !isClient(path)).map((path) => [path, clientReason(path)]);
    expect(missing.filter(([, reason]) => reason)).toEqual([]);
  });

  describe.each(items.map((item) => [item.name, item]))("%s", (name, item) => {
    const code = item.files.filter((path) => /\.tsx?$/.test(path));
    const imported = code.flatMap((path) => importsOf(path).map((specifier) => ({ path, specifier })));

    it("has a title, a description and files that exist", () => {
      expect(item.title).toBeTruthy();
      expect(item.description).toMatch(/\.$/);
      for (const path of item.files) expect(() => read(path), path).not.toThrow();
    });

    it.runIf(item.type === "registry:ui")("has a showcase page and a test", () => {
      expect(files(`src/docs/*/${name}.tsx`)).toHaveLength(1);
      expect(files(`tests/${name}.test.tsx`)).toHaveLength(1);
    });

    it("names every item it needs", () => {
      const needed = imported
        .filter(({ specifier }) => specifier.startsWith("."))
        .map(({ path, specifier }) => ownerOf.get(resolveImport(path, specifier)) ?? `unknown ${specifier}`)
        .filter((owner) => owner !== name);
      if (item.type === "registry:ui") needed.push("tokens");
      if (code.some((path) => read(path).includes("enesoglu-hop"))) needed.push("motion");
      expect(item.registryDependencies ?? []).toEqual(
        expect.arrayContaining([...new Set(needed)].map((owner) => `@enesoglu/${owner}`)),
      );
    });

    it("depends only on items that exist", () => {
      const known = items.map((other) => `@enesoglu/${other.name}`);
      expect((item.registryDependencies ?? []).filter((dependency) => !known.includes(dependency))).toEqual([]);
    });

    it("names every npm package it needs, in the version of package.json", () => {
      const needed = [
        ...new Set(
          imported
            .map(({ specifier }) => specifier)
            .filter((specifier) => !specifier.startsWith("."))
            .map(packageName)
            .filter((specifier) => specifier !== "react" && specifier !== "react-dom"),
        ),
      ];
      const listed = (item.dependencies ?? []).map((dependency) => dependency.replace(/(.)@.*$/, "$1"));
      expect(listed).toEqual(expect.arrayContaining(needed));
      for (const dependency of item.dependencies ?? []) {
        const version = dependency.match(/.@(.+)$/)?.[1];
        if (version) expect(packageJson.dependencies[packageName(dependency.replace(/(.)@.*$/, "$1"))]).toBe(version);
      }
    });
  });
});
