import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { InlineLoading, type LoadingState } from "../../ui/inline-loading";

function States() {
  return (
    <div className="grid gap-4">
      <InlineLoading state="working">Saving the receipt</InlineLoading>
      <InlineLoading state="done">Receipt saved</InlineLoading>
      <InlineLoading state="failed">Not saved: the connection was lost</InlineLoading>
    </div>
  );
}

/** The line is there before the first press, so that each change is read out. The first try fails. */
function WithButton() {
  const [state, setState] = useState<LoadingState>("idle");
  const [tries, setTries] = useState(0);
  const words = {
    idle: "",
    working: "Sending 3 pages",
    done: "Sent to the printer",
    failed: "The printer did not answer. Check that it is on.",
  };
  return (
    <div className="grid justify-items-start gap-4">
      <Button
        kind="secondary"
        onClick={() => {
          if (state === "working") return;
          setState("working");
          setTries(tries + 1);
          setTimeout(() => setState(tries % 2 === 0 ? "failed" : "done"), 1500);
        }}
      >
        {state === "failed" ? "Send again" : "Send"}
      </Button>
      <InlineLoading state={state}>{words[state]}</InlineLoading>
    </div>
  );
}

function LongWords() {
  return (
    <InlineLoading state="failed" className="max-w-72">
      Zusammenfassung-der-Haushaltsausgaben-2026.pdf is larger than 20 MB
    </InlineLoading>
  );
}

export default {
  use: "Follows one action beside the control that started it. For a message away from the control, use an alert.",
  examples: { States, WithButton, LongWords },
  keys: [],
} satisfies Doc;
