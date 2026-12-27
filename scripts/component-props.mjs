/*
 * Reads the props of every component from its TypeScript source, so the
 * props table of the showcase is never written, or forgotten, by hand. It only
 * parses: no type checker, which keeps it fast.
 */
import { globSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** Every source file that can hold a component or its types. */
export function componentFiles() {
  return globSync("src/{ui,brand}/**/*.tsx", { cwd: root })
    .map((path) => path.replaceAll("\\", "/"))
    .sort();
}

const docOf = (node) => {
  const comment = node.jsDoc?.at(-1)?.comment;
  return (typeof comment === "string" ? comment : ts.getTextOfJSDocComment(comment))?.replace(/\s+/g, " ").trim() ?? "";
};

const literals = (node) =>
  (node && ts.isUnionTypeNode(node) ? [...node.types] : [node])
    .filter((type) => type && ts.isLiteralTypeNode(type) && ts.isStringLiteral(type.literal))
    .map((type) => type.literal.text);

/**
 * `{ "src/ui/button.tsx": [{ component, props, inherits }] }`. A prop has a
 * name, its type as written, `required`, its default and its comment.
 * `inherits` names what else the component takes, such as `<button>`.
 */
export function readComponentProps(paths = componentFiles(), read = (path) => readFileSync(resolve(root, path), "utf8")) {
  const sources = paths.map((path) => [path, ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)]);
  const local = new Map(); // file → name → declaration
  const shared = new Map(); // exported names of the whole library
  for (const [path, source] of sources) {
    const names = new Map();
    for (const statement of source.statements) {
      if (!ts.isInterfaceDeclaration(statement) && !ts.isTypeAliasDeclaration(statement)) continue;
      names.set(statement.name.text, statement);
      if (statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)) {
        shared.set(statement.name.text, statement);
      }
    }
    local.set(path, names);
  }

  const merge = (into, from) => {
    for (const [name, prop] of from.props) {
      if (!into.props.get(name)?.doc) into.props.set(name, prop);
    }
    for (const name of from.inherits) into.inherits.add(name);
  };

  function collect(node, seen = new Set()) {
    const found = { props: new Map(), inherits: new Set() };
    const source = node.getSourceFile();
    const addMembers = (members) => {
      for (const member of members) {
        if (!ts.isPropertySignature(member)) continue;
        found.props.set(member.name.text, {
          name: member.name.text,
          type: member.type?.getText(source).replace(/\s+/g, " ").replace(/^\| /, "") ?? "unknown",
          required: !member.questionToken,
          doc: docOf(member),
        });
      }
    };
    const declaration = (name) => local.get(source.fileName)?.get(name) ?? shared.get(name);
    const reference = (name, args, text) => {
      const target = declaration(name);
      if (target && !seen.has(target)) merge(found, collect(target, new Set([...seen, target])));
      else if (name === "Omit" || name === "Pick") {
        const inner = collect(args[0], seen);
        const names = literals(args[1]);
        if (name === "Omit") names.forEach((key) => inner.props.delete(key));
        else {
          for (const key of [...inner.props.keys()]) if (!names.includes(key)) inner.props.delete(key);
          const rest = names.filter((key) => !inner.props.has(key));
          inner.inherits = new Set(rest.length ? [`${rest.join(", ")} of ${[...inner.inherits].join(", ")}`] : []);
        }
        merge(found, inner);
      } else if (name.startsWith("ComponentProps")) {
        const [of] = args;
        found.inherits.add(
          ts.isLiteralTypeNode(of) ? `<${of.literal.text}>` : of.getText(source).replace(/^typeof /, "").replace(/^Base(?=[A-Z])/, "").replace(/<.*/, ""),
        );
      } else if (name === "SVGProps") found.inherits.add("<svg>");
      else found.inherits.add(text.replace(/^Base(?=[A-Z])/, "").replace(/\.Props(<.*)?$/, "").replace(/<.*/, ""));
    };

    if (ts.isInterfaceDeclaration(node)) {
      addMembers(node.members);
      for (const clause of node.heritageClauses ?? []) {
        for (const type of clause.types) {
          reference(type.expression.getText(source), type.typeArguments ?? [], type.getText(source));
        }
      }
    } else if (ts.isTypeAliasDeclaration(node)) merge(found, collect(node.type, seen));
    else if (ts.isTypeLiteralNode(node)) addMembers(node.members);
    else if (ts.isUnionTypeNode(node) || ts.isIntersectionTypeNode(node)) {
      const parts = node.types.map((type) => collect(type, seen));
      for (const part of parts) merge(found, part);
      if (ts.isUnionTypeNode(node)) {
        // required only when every alternative asks for it
        for (const [name, prop] of found.props) {
          prop.required = parts.every((part) => part.props.get(name)?.required);
        }
      }
    } else if (ts.isParenthesizedTypeNode(node)) merge(found, collect(node.type, seen));
    else if (ts.isTypeReferenceNode(node)) {
      reference(node.typeName.getText(source), node.typeArguments ?? [], node.getText(source));
    }
    return found;
  }

  const result = {};
  for (const [path, source] of sources) {
    result[path] = source.statements
      .filter(
        (statement) =>
          ts.isFunctionDeclaration(statement) &&
          /^[A-Z]/.test(statement.name?.text ?? "") &&
          statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword),
      )
      .map((statement) => {
        const [parameter] = statement.parameters;
        const found = parameter?.type ? collect(parameter.type) : { props: new Map(), inherits: new Set() };
        if (parameter && ts.isObjectBindingPattern(parameter.name)) {
          for (const element of parameter.name.elements) {
            const prop = found.props.get((element.propertyName ?? element.name).text);
            if (prop && element.initializer) prop.default = element.initializer.getText(source);
          }
        }
        return {
          component: statement.name.text,
          props: [...found.props.values()].sort((a, b) => Number(b.required) - Number(a.required)),
          inherits: [...found.inherits],
        };
      });
  }
  return result;
}

/** `import props from "virtual:component-props"` in the showcase. */
export function componentProps() {
  const id = "virtual:component-props";
  return {
    name: "component-props",
    resolveId: (source) => (source === id ? `\0${id}` : undefined),
    load(source) {
      if (source !== `\0${id}`) return undefined;
      const paths = componentFiles();
      for (const path of paths) this.addWatchFile(resolve(root, path));
      return `export default ${JSON.stringify(readComponentProps(paths))}`;
    },
  };
}
