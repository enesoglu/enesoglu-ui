import { describe, expect, it } from "vitest";
import { readComponentProps } from "../scripts/component-props.mjs";
import { exampleSource } from "../src/showcase/example-source";

describe("props table", () => {
  it("reads names, defaults, comments and what is inherited", () => {
    const source = `
      type Root = {
        /** Mine. */
        size?: number;
        hidden: string;
      };
      export interface ThingProps extends Omit<Root, "hidden">, ComponentProps<"a"> {
        /** Its words. */
        label: string;
      }
      export function Thing({ size = 2, label }: ThingProps) { return null; }`;
    expect(readComponentProps(["thing.tsx"], () => source)["thing.tsx"]).toEqual([
      {
        component: "Thing",
        inherits: ["<a>"],
        props: [
          { name: "label", type: "string", required: true, doc: "Its words." },
          { name: "size", type: "number", required: false, doc: "Mine.", default: "2" },
        ],
      },
    ]);
  });
});

describe("example source", () => {
  it("cuts out one example with its comment and the imports it uses", () => {
    const page = [
      'import { Button, type Kind } from "../../ui/button";',
      'import { Dot } from "../../ui/dot";',
      "",
      "/** Two",
      " * lines. */",
      "function Small() {",
      "  return <Button />;",
      "}",
      "",
      "function Other() {",
      "  return <Dot />;",
      "}",
      "",
    ].join("\n");
    expect(exampleSource(page, "Small")).toEqual({
      note: "Two lines.",
      code: 'import { Button } from "@/ui/button";\n\nfunction Small() {\n  return <Button />;\n}',
    });
  });
});
