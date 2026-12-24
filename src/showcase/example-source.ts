/** The code and the sentence of one example, cut out of the text of its page. */
export function exampleSource(source: string, name: string): { code: string; note: string } {
  const text = source.replaceAll("\r\n", "\n");
  const start = text.search(new RegExp(`^(export )?function ${name}\\(`, "m"));
  if (start < 0) return { code: "", note: "" };
  const end = text.indexOf("\n}\n", start);
  const code = text.slice(start, end < 0 ? undefined : end + 2).replace(/^export /, "");

  const comment = /\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\n$/.exec(text.slice(0, start));
  const note = comment ? comment[1].replace(/^\s*\* ?/gm, " ").replace(/\s+/g, " ").trim() : "";

  const used = (word: string) => new RegExp(`\\b${word}\\b`).test(code);
  const imports = [...text.matchAll(/^import (type )?([\s\S]*?) from "([^"]+)";$/gm)].flatMap(
    ([, type = "", names, from]) => {
      const path = from.replace(/^(\.\.\/)+/, "@/");
      const list = /^\{([\s\S]*)\}$/.exec(names)?.[1];
      if (list === undefined) return used(names.replace(/^\* as /, "")) ? [`import ${type}${names} from "${path}";`] : [];
      const kept = list.split(",").map((word) => word.trim()).filter((word) => word && used(word.replace(/^type /, "")));
      return kept.length > 0 ? [`import ${type}{ ${kept.join(", ")} } from "${path}";`] : [];
    },
  );
  return { code: imports.length > 0 ? `${imports.join("\n")}\n\n${code}` : code, note };
}
