import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { PasswordField } from "../../ui/password-field";

function Default() {
  return <PasswordField label="Password" name="password" defaultValue="correct horse" className="max-w-80" />;
}

function Shown() {
  return <PasswordField label="Wi-Fi password" defaultValue="mavi-deniz-42" defaultRevealed autoComplete="off" className="max-w-80" />;
}

/** `new-password` lets password managers offer one. The hint follows what is typed. */
function NewPassword() {
  const [password, setPassword] = useState("");
  const missing = 12 - password.length;
  return (
    <PasswordField
      label="New password"
      autoComplete="new-password"
      required
      minLength={12}
      value={password}
      onChange={(event) => setPassword(event.target.value)}
      hint={password === "" ? "At least 12 characters" : missing > 0 ? `${missing} more to go` : "Long enough"}
      className="max-w-80"
    />
  );
}

function WithError() {
  return <PasswordField label="Current password" defaultValue="12345678" error="This is not the password of ada@example.com." className="max-w-80" />;
}

function Disabled() {
  return <PasswordField label="Old password" defaultValue="unchanged" disabled className="max-w-80" />;
}

export default {
  use: "A password, a key or anything else that others should not read over a shoulder.",
  examples: { Default, Shown, NewPassword, WithError, Disabled },
  keys: [["Tab", "Goes to the field, then to the eye"], ["Space or Enter on the eye", "Shows or hides the letters"]],
} satisfies Doc;
