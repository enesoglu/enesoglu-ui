import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { Radio } from "../../ui/radio";
import { SettingRow, SettingRows } from "../../ui/setting-row";
import { Switch } from "../../ui/switch";
import { TextField } from "../../ui/text-field";

/** Closed, a row says what it is set to. */
function Default() {
  const [body, setBody] = useState("Square");
  return (
    <SettingRows>
      <SettingRow label="Shapes" value={`${body} body`} defaultOpen>
        <Radio
          aria-label="Body"
          options={[
            { value: "Square", label: "Square" },
            { value: "Round", label: "Round" },
          ]}
          value={body}
          onValueChange={setBody}
        />
      </SettingRow>
      <SettingRow label="Logo" value="None">
        <Button size="small" kind="secondary">
          Choose a picture
        </Button>
      </SettingRow>
      <SettingRow label="Advanced" value="15% error correction, 4 module margin">
        <TextField label="Margin" defaultValue="4" className="max-w-40" />
      </SettingRow>
    </SettingRows>
  );
}

/** A single control needs no opening: it stands in the row. */
function WithControl() {
  return (
    <SettingRows>
      <SettingRow
        label="Suggestions"
        description="Proposes names and categories for unknown items"
        value={<Switch label="Suggest names and categories" defaultChecked />}
      />
      <SettingRow label="Account" description="mail@example.com" value="Signed in" />
    </SettingRows>
  );
}

/** Press save: the row closes and the dot hops until the new value is kept. */
function Saving() {
  const [name, setName] = useState("Home shopping");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  return (
    <SettingRows>
      <SettingRow label="Note" value={name} open={open} onOpenChange={setOpen} saving={saving}>
        <form
          className="grid max-w-80 gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            setName(String(new FormData(event.currentTarget).get("note")));
            setOpen(false);
            setSaving(true);
            setTimeout(() => setSaving(false), 1500);
          }}
        >
          <TextField label="Note for new receipts" name="note" defaultValue={name} />
          <Button type="submit" size="small" className="justify-self-start">
            Save
          </Button>
        </form>
      </SettingRow>
      <SettingRow label="Backup" value="Google Drive" saving>
        <Button size="small">Back up now</Button>
      </SettingRow>
    </SettingRows>
  );
}

function WithError() {
  return (
    <SettingRows>
      <SettingRow label="Email" value="mail@example.com" error="The address was not saved. Check the connection and try again.">
        <TextField label="New address" className="max-w-80" />
      </SettingRow>
    </SettingRows>
  );
}

function Disabled() {
  return (
    <SettingRows>
      <SettingRow label="Server" value="Set by the administrator" disabled>
        <TextField label="Address" />
      </SettingRow>
    </SettingRows>
  );
}

export default {
  use: "Settings that show their value while closed and open in place. For rows that lead to another page, use a list.",
  examples: { Default, WithControl, Saving, WithError, Disabled },
  keys: [["Enter or Space", "Opens or closes the row"], ["Tab", "Goes into the open row"]],
  wide: true,
} satisfies Doc;
