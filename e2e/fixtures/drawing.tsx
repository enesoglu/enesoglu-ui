/* A page for the tests only: the component sheet as it is drawn in Penpot, in all six colours. */
import { createRoot } from "react-dom/client";
import "../../src/app.css";
import type { ReactNode } from "react";
import { AddressLogo } from "../../src/brand/address-logo";
import { AppHeader } from "../../src/brand/app-header";
import { AppShape, type AppName } from "../../src/brand/app-shape";
import { Icon } from "../../src/brand/icon";
import { Button } from "../../src/ui/button";
import { Checkbox } from "../../src/ui/checkbox";
import { Dialog, DialogClose } from "../../src/ui/dialog";
import { IconButton } from "../../src/ui/icon-button";
import { Progress } from "../../src/ui/progress";
import { Radio } from "../../src/ui/radio";
import { Select } from "../../src/ui/select";
import { Sheet, SheetClose } from "../../src/ui/sheet";
import { Status } from "../../src/ui/status";
import { Switch } from "../../src/ui/switch";
import { Tabs } from "../../src/ui/tabs";
import { TextField } from "../../src/ui/text-field";
import { Textarea } from "../../src/ui/textarea";
import { cn } from "../../src/lib/utils";

const apps: AppName[] = ["enesoglu", "rolla", "receipt", "qr", "cv", "relay"];

function Part({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("w-45", className)}>{children}</div>;
}

/** The component sheet: every part in one app colour. */
function SheetColumn({ app }: { app: AppName }) {
  return (
    <section data-app={app} aria-label={app} className="flex w-45 flex-col items-start">
      <Part>
        <div className="flex h-14 items-center text-accent-text">
          <AppShape
            app={app}
            height={app === "relay" ? 41 : 56}
            className={app === "relay" ? "ms-0.5 translate-y-px" : "size-14"}
          />
        </div>
        <h2 className="mt-5 text-2xl/7 font-extrabold tracking-[-0.03em] text-ink">{app}</h2>
      </Part>
      <Part className="mt-7 flex flex-col items-start gap-3">
        <Button className="w-45">Save</Button>
        <Button kind="secondary" className="w-45">
          Cancel
        </Button>
      </Part>
      <Part className="mt-6">
        <Tabs
          orientation="vertical"
          items={[
            { value: "current", label: "Current" },
            { value: "section", label: "Section" },
          ]}
        />
      </Part>
      <Part className="mt-4 flex flex-col gap-1">
        <Checkbox label="Label" defaultChecked />
        <Radio
          aria-label="Label"
          options={[{ value: "label", label: "Label" }]}
          defaultValue="label"
        />
      </Part>
      <Part className="mt-3.5">
        <Switch aria-label="Label" defaultChecked />
      </Part>
      <Part className="mt-[27px] flex flex-col gap-[19px]">
        <Status kind="ok">Reading the items</Status>
        <Status kind="error">2 errors</Status>
      </Part>
      <Part className="mt-8">
        <Progress value={62} aria-label="Reading the items" />
      </Part>
      <Part className="mt-[22px]">
        <TextField
          label="Name"
          defaultValue="Value"
          hint="Shown on every page"
          className="[&_input]:border-[3px] [&_input]:border-ink [&_input:focus-visible]:outline-3 [&_input:focus-visible]:outline-offset-2 [&_input:focus-visible]:outline-ink"
        />
      </Part>
    </section>
  );
}

/** The parts that `screens/ui` does not draw: header, icons and overlays. */
function ExtraColumn({ app }: { app: AppName }) {
  return (
    <section
      id={`${app}-parts`}
      data-app={app}
      aria-label={`${app} extras`}
      className="flex w-45 flex-col items-start"
    >
      <Part>
        <div className="flex gap-3">
          <IconButton kind="secondary" aria-label="Add">
            <Icon name="plus" />
          </IconButton>
          <IconButton aria-label="More">
            <Icon name="dots" />
          </IconButton>
        </div>
      </Part>
      <Part className="mt-8">
        <Select
          id={`${app}-language`}
          label="Language"
          placeholder="Choose"
          data-app={app}
          options={[
            { value: "en", label: "English" },
            { value: "tr", label: "Türkçe" },
          ]}
        />
      </Part>
      <Part className="mt-8">
        <Radio
          aria-label={`${app} choice`}
          options={[
            { value: "one", label: "Option one" },
            { value: "two", label: "Option two" },
          ]}
          defaultValue="one"
        />
      </Part>
      <Part className="mt-8">
        <Textarea label="Note" placeholder="A short note" />
      </Part>
      <Part className="mt-8">
          <Button busy aria-label="Saving">Save</Button>
      </Part>
      <Part className="mt-8">
        <Dialog
          trigger={<Button kind="secondary">Delete item</Button>}
          title="Delete this item?"
          data-app={app}
          description="This cannot be undone."
        >
          <Button kind="destructive">Delete</Button>
          <DialogClose>Cancel</DialogClose>
        </Dialog>
      </Part>
      <Part className="mt-8">
        <Sheet
          trigger={<Button kind="secondary">Filter</Button>}
          title="Filter"
          description="Narrow the list."
          data-app={app}
        >
          <SheetClose kind="primary">Apply</SheetClose>
          <SheetClose>Cancel</SheetClose>
        </Sheet>
      </Part>
    </section>
  );
}

function Drawing() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <main className="flex flex-wrap gap-x-[42px] gap-y-16 px-5 pt-10 pb-24 md:px-16 md:pt-14">
        <h1 className="sr-only">enesoglu-ui showcase</h1>
        {apps.map((app) => (
          <SheetColumn key={app} app={app} />
        ))}
      </main>
      <section aria-label="Headers" className="border-t border-line">
        {apps.map((app) => (
          <div key={app} data-app={app} className="border-b border-line">
            <AppHeader
              app={app}
              sections={[
                { label: app === "qr" ? "Single" : "Current", current: true },
                { label: app === "qr" ? "Bulk" : "Parts", href: `#${app}-parts` },
              ]}
            />
          </div>
        ))}
      </section>
      <section aria-label="Address logos" className="grid gap-5 border-b border-line px-5 py-8 md:px-16">
        {apps.map((app) => (
          <div key={app} data-app={app} className="min-w-0 text-accent-text">
            <AddressLogo app={app} className="h-8 w-auto max-w-full" />
          </div>
        ))}
      </section>
      <section
        aria-label="More parts"
        className="flex flex-wrap gap-x-[42px] gap-y-16 px-5 pt-16 pb-24 md:px-16"
      >
        {apps.map((app) => (
          <ExtraColumn key={app} app={app} />
        ))}
      </section>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Drawing />);
