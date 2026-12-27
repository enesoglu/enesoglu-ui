/* A page for the tests only: one form and the states the showcase does not draw. */
import { useRef, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import "../../src/app.css";
import { Button } from "../../src/ui/button";
import { Checkbox } from "../../src/ui/checkbox";
import { IconButton } from "../../src/ui/icon-button";
import { NumberField } from "../../src/ui/number-field";
import { PasswordField } from "../../src/ui/password-field";
import { Radio } from "../../src/ui/radio";
import { Select } from "../../src/ui/select";
import { Switch } from "../../src/ui/switch";
import { TextField } from "../../src/ui/text-field";
import { Textarea } from "../../src/ui/textarea";

const long = "A very long sentence that has to wrap inside a narrow column. ".repeat(3);

function Fixture() {
  const [sent, setSent] = useState("");
  const name = useRef<HTMLInputElement>(null);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(new URLSearchParams(new FormData(event.currentTarget) as never).toString());
  };
  return (
    <main className="grid w-60 gap-4 p-5">
      <h1>Form fixture</h1>
      <form onSubmit={submit} className="grid gap-4">
        <TextField ref={name} label="Name" name="name" required />
        <Textarea label="Note" name="note" defaultValue="Start" />
        <Select
          label="Language"
          name="language"
          required
          data-app="qr"
          placeholder="Choose"
          options={[
            { value: "en", label: "English" },
            { value: "tr", label: "Türkçe" },
          ]}
        />
        <Checkbox label={long} name="terms" />
        <Radio
          aria-label="Plan"
          name="plan"
          defaultValue="month"
          options={[
            { value: "month", label: "Monthly" },
            { value: "year", label: "Yearly" },
          ]}
        />
        <Switch label="News" name="news" />
        <Button type="submit">Send</Button>
        <Button type="reset" kind="secondary">
          Reset
        </Button>
        <Button type="submit" busy>
          Saving
        </Button>
      </form>
      <Button kind="quiet" onClick={() => name.current?.focus()}>
        Go to name
      </Button>
      <output aria-label="Sent">{sent}</output>

      <TextField label="Wrong field" error={long} />
      <Textarea label="Wrong note" error="Write a note." />
      <Select label="Wrong choice" error="Pick one." options={[]} />
      <PasswordField label="Wrong password" error="Write your password." />
      <TextField label="Off field" disabled />
      <Textarea label="Off note" disabled />
      <Select label="Off choice" disabled options={[]} />
      <PasswordField label="Off password" disabled />
      <Checkbox label="Off box" disabled />
      <TextField label="Fixed field" readOnly defaultValue="qr.enesoglu.com" />
      <Textarea label="Fixed note" readOnly defaultValue="Set by the restaurant" />
      <Select label="Fixed choice" readOnly value="en" options={[{ value: "en", label: "English" }]} />
      <NumberField label="Fixed number" readOnly defaultValue={2} />
      <Button disabled>Off button</Button>
      <Button kind="destructive">Delete</Button>
      <IconButton kind="primary" aria-label="Primary icon">
        +
      </IconButton>
      <div className="flex">
        <Checkbox aria-label="Bare box" />
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<Fixture />);
