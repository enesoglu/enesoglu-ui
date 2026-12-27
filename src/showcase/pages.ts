import type { Doc } from "./doc";

/** Order of the groups; any other folder in `src/docs` comes after these. */
const groupOrder = ["foundations", "brand", "text", "actions", "forms", "navigation", "data", "feedback", "overlays", "layout"];

export interface RegistryItem {
  name: string;
  title: string;
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: string[];
}

export interface Page {
  /** The route: `forms/text-field`. */
  path: string;
  group: string;
  name: string;
  title: string;
  doc: Doc;
  item: RegistryItem;
  /** The text of the page file, for the code of the examples. */
  source: string;
}

const docs = import.meta.glob<Doc>("../docs/*/*.tsx", { eager: true, import: "default" });
const sources = import.meta.glob<string>("../docs/*/*.tsx", { eager: true, import: "default", query: "?raw" });
const registry = import.meta.glob<RegistryItem>("../../registry/*.json", { eager: true, import: "default" });

export const itemOf = (name: string): RegistryItem | undefined => registry[`../../registry/${name}.json`];

const rank = (group: string) => (groupOrder.includes(group) ? groupOrder.indexOf(group) : groupOrder.length);

export const pages: Page[] = Object.entries(docs)
  .map(([file, doc]) => {
    const [group, name] = file.replace("../docs/", "").replace(".tsx", "").split("/");
    const item = itemOf(name);
    if (!item) throw new Error(`src/docs/${group}/${name}.tsx has no registry/${name}.json`);
    return { path: `${group}/${name}`, group, name, title: item.title, doc, item, source: sources[file] };
  })
  .sort((a, b) => rank(a.group) - rank(b.group) || a.group.localeCompare(b.group) || a.title.localeCompare(b.title));

export const groups = [...new Set(pages.map((page) => page.group))];

export const pageOf = (name: string) => pages.find((page) => page.name === name);

/** "text-field", "WithHint" and "InASentence" all read as a sentence. */
export function sentence(name: string) {
  const words = name
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1 $2")
    .replaceAll("-", " ")
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
