import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { OtpField } from "../../ui/otp-field";

function Default() {
  return <OtpField label="Code" name="code" hint="We sent it to ada@example.com" />;
}

/** `onComplete` runs with the last figure, so nobody has to press a button. */
function Checking() {
  const [code, setCode] = useState("482");
  const [state, setState] = useState<"typing" | "right" | "wrong">("typing");
  return (
    <OtpField
      label="Confirm your e-mail"
      value={code}
      onValueChange={(next) => {
        setCode(next);
        setState("typing");
      }}
      onComplete={(next) => setState(next === "482913" ? "right" : "wrong")}
      hint={state === "right" ? "Confirmed" : "Try 482 913"}
      error={state === "wrong" && "This code is not right. Check the last message."}
    />
  );
}

/** `mask` hides the figures. */
function Pin() {
  return <OtpField label="PIN" length={4} mask defaultValue="12" />;
}

function LettersAndFigures() {
  return <OtpField label="Invitation" length={6} characters="alphanumeric" defaultValue="K7QX" slotLabel={(position) => `Character ${position}`} />;
}

function WithError() {
  return <OtpField label="Expired code" required defaultValue="771204" error="This code has expired. Ask for a new one." />;
}

function Disabled() {
  return <OtpField label="Used code" defaultValue="305118" disabled />;
}

export default {
  use: "A short code from a message, or a PIN.",
  examples: { Default, Checking, Pin, LettersAndFigures, WithError, Disabled },
  keys: [
    ["Figures", "Fill the place and go to the next"],
    ["Paste", "Fills all places at once"],
    ["Backspace", "Takes the last figure back"],
    ["Arrow left and right", "Walk the figures"],
  ],
} satisfies Doc;
