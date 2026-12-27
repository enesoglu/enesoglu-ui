/* Assembles registry/<name>.json into registry.json, the file shadcn reads. */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** The fragments, in the order of their file names. */
export function readFragments() {
  return readdirSync(resolve(root, "registry"))
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => {
      const item = JSON.parse(readFileSync(resolve(root, "registry", file), "utf8"));
      if (item.name !== file.slice(0, -".json".length)) {
        throw new Error(`registry/${file} is named "${item.name}": the file and the item share one name`);
      }
      return item;
    });
}

/** A path in `src/` is installed at the same path, any other at the project root. */
const expandFile = (type) => (path) => ({
  path,
  type,
  target: path.startsWith("src/") ? path : `~/${path}`,
});

/** Parts name each other `@enesoglu/<name>` here; an app finds them by their address on GitHub, with nothing to set up. */
const address = (dependency) => dependency.replace(/^@enesoglu\//, "enesoglu/enesoglu-ui/");

export function renderRegistry(fragments = readFragments()) {
  const registry = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "enesoglu-ui",
    homepage: "https://enesoglu.com",
    items: fragments.map((item) => ({
      ...item,
      ...(item.registryDependencies && { registryDependencies: item.registryDependencies.map(address) }),
      files: item.files.map(expandFile(item.type)),
    })),
  };
  return `${JSON.stringify(registry, null, 2)}\n`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeFileSync(resolve(root, "registry.json"), renderRegistry());
}
