import { useEffect, useState } from "react";
import type { Doc } from "../../showcase/doc";
import { FileDrop } from "../../ui/file-drop";

function Default() {
  return (
    <FileDrop
      label="Receipts"
      name="receipts"
      multiple
      accept="image/*,.pdf"
      maxSize={10_000_000}
      prompt="Drop photos here or choose them"
      details="JPEG, PNG or PDF, up to 10 MB each"
      className="max-w-md"
    />
  );
}

/** `stateOf` writes into the row of a file: how much is sent, a word or an error. */
function Sending() {
  const [files, setFiles] = useState(() => [
    new File([new Uint8Array(2_400_000)], "migros-24-december.jpg"),
    new File([new Uint8Array(830_000)], "pharmacy.pdf"),
    new File([new Uint8Array(1_200_000)], "a-very-long-name-from-the-camera-roll-of-a-phone.jpg"),
  ]);
  const [sent, setSent] = useState(35);
  useEffect(() => {
    const timer = setInterval(() => setSent((now) => Math.min(now + 5, 100)), 900);
    return () => clearInterval(timer);
  }, []);
  return (
    <FileDrop
      label="More receipts"
      multiple
      value={files}
      onValueChange={setFiles}
      stateOf={(file) =>
        file.name === "pharmacy.pdf"
          ? { error: "The file is damaged." }
          : file.name.startsWith("a-very")
            ? { note: "Sent" }
            : sent < 100
              ? { progress: sent, note: `${sent}%` }
              : { note: "Sent" }
      }
      className="max-w-md"
    />
  );
}

/** Files of another kind, too large or too many are turned away by name. */
function OneFile() {
  return <FileDrop label="Logo" accept=".svg,.png" maxSize={500_000} details="SVG or PNG, up to 500 kB" hint="Shown in the middle of the code" className="max-w-md" />;
}

function WithError() {
  return <FileDrop label="Photo" required error="Add a photo of the receipt." className="max-w-md" />;
}

function Disabled() {
  return <FileDrop label="Archive" disabled details="The storage is full" className="max-w-md" />;
}

export default {
  use: "Takes files from the computer or the phone: photos, documents, a logo.",
  examples: { Default, Sending, OneFile, WithError, Disabled },
  keys: [["Enter or Space", "Opens the file window of the device"], ["Tab", "Goes to the crosses of the files"]],
} satisfies Doc;
