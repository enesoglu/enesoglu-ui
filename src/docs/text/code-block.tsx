import type { Doc } from "../../showcase/doc";
import { Code, CodeBlock } from "../../ui/code-block";
import { Text } from "../../ui/text";

/** One command. The label names it for screen readers and for the copy button. */
function Command() {
  return <CodeBlock label="install command" code="npm install --global relay-tools" />;
}

function WithTitle() {
  return (
    <CodeBlock
      title="components.json"
      label="components.json"
      code={`{
  "registries": {
    "@enesoglu": "https://ui.enesoglu.com/r/{name}.json"
  }
}`}
    />
  );
}

/** Lines longer than the block scroll sideways. The copy button stays. */
function LongLines() {
  return (
    <CodeBlock
      label="request"
      code={`curl --request POST "https://receipt.enesoglu.com/api/receipts?store=greengrocer&currency=TRY" --header "Content-Type: application/json" --data @receipt.json
echo "sent"`}
    />
  );
}

/** Wraps its lines and scrolls after five of them. */
function Log() {
  const log = Array.from(
    { length: 14 },
    (_, index) => `19:42:${String(index + 10)} usb: device ${index + 1} on port ${(index % 4) + 1} answered after ${(index * 7) % 23} ms`,
  ).join("\n");
  return <CodeBlock title="Log" label="log" code={log} wrap maxLines={5} />;
}

/** A highlighter can draw the lines; `code` is still what is copied. */
function Marked() {
  return (
    <CodeBlock label="settings" code={"theme = dark\nlanguage = tr"}>
      theme = <strong className="font-bold">dark</strong>
      {"\n"}language = tr
    </CodeBlock>
  );
}

function Inline() {
  return (
    <Text>
      Set <Code>data-theme</Code> to <Code>dark</Code> on the <Code>html</Code> element.
    </Text>
  );
}

export default {
  use: "Code, a command or a log that is read or copied.",
  examples: { Command, WithTitle, LongLines, Log, Marked, Inline },
  keys: [
    ["Tab", "Goes to the code, then to its copy button"],
    ["Arrow keys", "Scroll the code"],
  ],
} satisfies Doc;
