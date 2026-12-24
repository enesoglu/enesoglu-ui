import { useState } from "react";
import { Icon } from "../../brand/icon";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { IconButton } from "../../ui/icon-button";
import { InputGroup } from "../../ui/input-group";

/** The fixed part is quiet and follows the words while they grow. */
function Default() {
  return <InputGroup label="Address" name="address" defaultValue="receipt" suffix=".enesoglu.com" className="max-w-sm" />;
}

function PrefixAndSuffix() {
  return (
    <div className="grid max-w-sm gap-5">
      <InputGroup label="Website" type="text" prefix="https://" placeholder="example.com" inputMode="url" />
      <InputGroup label="Budget" prefix="₺" suffix=" a month" defaultValue="4500" inputMode="numeric" />
    </div>
  );
}

/** Pressing anywhere in the box goes to the field; the button keeps its own press. */
function WithAction() {
  const [copied, setCopied] = useState(false);
  const [code, setCode] = useState("");
  return (
    <div className="grid max-w-sm gap-5">
      <InputGroup
        label="Share link"
        prefix="qr.enesoglu.com/"
        defaultValue="f7k2m"
        readOnly
        action={
          <IconButton
            size="small"
            aria-label={copied ? "Copied" : "Copy the link"}
            onClick={() => navigator.clipboard.writeText("qr.enesoglu.com/f7k2m").then(() => setCopied(true))}
          >
            <Icon name={copied ? "check" : "copy"} size={20} />
          </IconButton>
        }
      />
      <InputGroup
        label="Discount code"
        value={code}
        onChange={(event) => setCode(event.target.value)}
        action={
          <Button kind="quiet" size="small" disabled={!code}>
            Apply
          </Button>
        }
      />
    </div>
  );
}

/** A suffix that is too long is cut off; what is typed keeps its place. */
function LongSuffix() {
  return <InputGroup label="Project address" defaultValue="summer-trip-to-the-coast" suffix=".a-very-long-workspace-name.enesoglu.com" className="max-w-sm" />;
}

function WithError() {
  return <InputGroup label="New address" required defaultValue="cv" suffix=".enesoglu.com" error="cv is taken. Try another name." className="max-w-sm" />;
}

function Disabled() {
  return <InputGroup label="Old address" defaultValue="projects" suffix=".enesoglu.com" disabled className="max-w-sm" />;
}

export default {
  use: "A field with a part that never changes, or with a button for its value.",
  examples: { Default, PrefixAndSuffix, WithAction, LongSuffix, WithError, Disabled },
  keys: [["Tab", "Goes to the field, then to its button"]],
} satisfies Doc;
