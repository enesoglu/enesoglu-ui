/* A page for the tests only: narrow toolbars where an app would put them. */
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/app.css";
import { Tabs } from "../../src/ui/tabs";
import { Toolbar } from "../../src/ui/toolbar";

const names = ["Edit", "Copy total", "Download photo", "Print", "Delete"];

/** The app renders again and again while the menu is open, and writes `items` inline. */
function Busy() {
  const [ticks, setTicks] = useState(0);
  const [picked, setPicked] = useState("");
  useEffect(() => {
    const timer = setInterval(() => setTicks((now) => now + 1), 100);
    return () => clearInterval(timer);
  }, []);
  return (
    <section>
      <output aria-label="Ticks">{ticks}</output>
      <output aria-label="Picked">{picked}</output>
      <Toolbar label="Busy" items={names.map((label) => ({ label, onSelect: () => setPicked(`${label} at ${ticks}`) }))} />
    </section>
  );
}

function Fixture() {
  return (
    <main className="grid w-64 gap-4 p-5">
      <h1>Toolbar fixture</h1>
      <Busy />
      <Tabs
        items={[
          { value: "words", label: "Words", content: "Words" },
          { value: "actions", label: "Actions", content: <Toolbar label="In a tab" items={names.map((label) => ({ label }))} /> },
        ]}
      />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<Fixture />);
