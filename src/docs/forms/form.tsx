import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { Form } from "../../ui/form";
import { PasswordField } from "../../ui/password-field";
import { Select } from "../../ui/select";
import { TextField } from "../../ui/text-field";
import { Textarea } from "../../ui/textarea";

const wait = (time: number) => new Promise((done) => setTimeout(done, time));

/** Send it empty: each field says what it needs, and the first one gets the cursor. */
function Default() {
  const [sent, setSent] = useState("");
  return (
    <Form
      onSubmit={async (data) => {
        await wait(900);
        setSent(`Thank you, ${data.get("name")}.`);
      }}
      messageFor={(name, validity) =>
        name === "name" ? "Write your name." : validity.valueMissing ? "Write your e-mail address." : "This address is not complete."
      }
      className="max-w-sm"
    >
      {({ error, submitting }) => (
        <>
          <TextField label="Name" name="name" autoComplete="name" required error={error("name")} />
          <TextField label="E-mail" name="email" type="email" autoComplete="email" required error={error("email")} />
          <Textarea label="Message" name="message" />
          <div className="flex flex-wrap items-center gap-4">
            <Button type="submit" busy={submitting}>
              Send
            </Button>
            <p role="status">{sent}</p>
          </div>
        </>
      )}
    </Form>
  );
}

/** What `onSubmit` returns goes to its field. An error without a field stands on top. */
function ErrorsOfTheServer() {
  return (
    <Form
      onSubmit={async (data) => {
        await wait(900);
        if (data.get("user") !== "ada") return { user: "Nobody has this name. Try ada." };
        return { sign: "The password is not right, or the account is locked." };
      }}
      messageFor={() => "This is needed."}
      className="max-w-sm"
    >
      {({ error, submitting }) => (
        <>
          <TextField label="User name" name="user" autoComplete="username" required defaultValue="deniz" error={error("user")} />
          <PasswordField label="Password" name="password" required defaultValue="secret" error={error("password")} />
          <Button type="submit" busy={submitting}>
            Sign in
          </Button>
        </>
      )}
    </Form>
  );
}

const serverErrors = {
  title: "Write a title of up to 60 characters.",
  store: "Pick a store.",
  account: "Your changes are not saved. Send the form again.",
};

/** With `summary`, all errors are listed on top. A press goes to the field. */
function Summary() {
  return (
    <Form
      errors={serverErrors}
      summary={(count) => (count === 1 ? "One field needs another look" : `${count} fields need another look`)}
      onSubmit={() => undefined}
      className="max-w-sm"
    >
      {({ error }) => (
        <>
          <TextField label="Title" name="title" error={error("title")} />
          <Select
            label="Store"
            name="store"
            placeholder="Choose"
            options={[
              { value: "migros", label: "Migros" },
              { value: "file", label: "File" },
            ]}
            error={error("store")}
          />
          <Button type="submit">Save</Button>
        </>
      )}
    </Form>
  );
}

export default {
  use: "Everything that is sent with one button: checks the fields, shows what is wrong and waits for the answer.",
  examples: { Default, ErrorsOfTheServer, Summary },
  keys: [["Enter", "Sends the form from any field with one line"]],
} satisfies Doc;
