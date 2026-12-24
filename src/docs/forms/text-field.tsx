import { Icon } from "../../brand/icon";
import type { Doc } from "../../showcase/doc";
import { TextField } from "../../ui/text-field";

function Default() {
  return <TextField label="Name" defaultValue="Home shopping" hint="Shown on every page" className="max-w-80" />;
}

function Required() {
  return <TextField label="E-mail" type="email" required placeholder="name@example.com" className="max-w-80" />;
}

/** Every fixed word has a prop, for a page in another language. */
function OtherLanguage() {
  return <TextField label="Ad" required requiredLabel="Zorunlu" className="max-w-80" />;
}

/** The error takes the place of the hint. */
function WithError() {
  return <TextField label="Year" defaultValue="20226" error="Write four figures." className="max-w-80" />;
}

/** An icon before the words, a unit after them. */
function StartAndEnd() {
  return (
    <div className="grid max-w-80 gap-5">
      <TextField label="Store" placeholder="Search" start={<Icon name="search" size={18} />} />
      <TextField label="Weight" defaultValue="2" end={<span className="text-quiet">kg</span>} />
    </div>
  );
}

function Disabled() {
  return <TextField label="Address" defaultValue="qr.enesoglu.com" disabled className="max-w-80" />;
}

export default {
  use: "One line of text, a number or an address.",
  examples: { Default, Required, OtherLanguage, WithError, StartAndEnd, Disabled },
  keys: [["Tab", "Goes to the field"]],
} satisfies Doc;
