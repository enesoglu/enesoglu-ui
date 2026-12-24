import { useEffect, useState } from "react";
import type { Doc } from "../../showcase/doc";
import { Combobox } from "../../ui/combobox";

const cities = ["Adana", "Ankara", "Antalya", "Bursa", "Diyarbakır", "Eskişehir", "Gaziantep", "İstanbul", "İzmir", "Konya", "Trabzon"].map(
  (name) => ({ value: name.toLocaleLowerCase("tr"), label: name }),
);

const people = [
  { value: "ada", label: "Ada Yılmaz", description: "ada@example.com" },
  { value: "deniz", label: "Deniz Kaya", description: "deniz@example.com" },
  { value: "ece", label: "Ece Demir", description: "ece@example.com" },
  { value: "mert", label: "Mert Şahin", description: "mert@example.com" },
  { value: "selin", label: "Selin Aydın", description: "Has no account yet", disabled: true },
];

function Default() {
  return <Combobox label="City" options={cities} locale="tr" placeholder="Search a city" hint="Where the trip starts" className="max-w-80" />;
}

function Chosen() {
  return <Combobox label="Arrival" options={cities} locale="tr" defaultValue="izmir" className="max-w-80" />;
}

/** The chosen ones stand in the field. Backspace takes the last one back. */
function Several() {
  return <Combobox multiple label="Share with" options={people} defaultValue={["ada", "ece"]} placeholder="Add a person" className="max-w-md" />;
}

function ManyChosen() {
  return (
    <Combobox
      multiple
      label="Stops"
      options={cities}
      locale="tr"
      defaultValue={cities.slice(0, 7).map((city) => city.value)}
      className="max-w-md"
    />
  );
}

/** Rows of one group stand under its heading. */
function Groups() {
  return (
    <Combobox
      label="Font"
      options={[
        { value: "onest", label: "Onest", group: "Sans" },
        { value: "inter", label: "Inter", group: "Sans" },
        { value: "literata", label: "Literata", group: "Serif" },
        { value: "lora", label: "Lora", group: "Serif" },
      ]}
      placeholder="Search a font"
      className="max-w-80"
    />
  );
}

/** With `allowFree`, words that are not in the list can be used too. */
function OwnWords() {
  return (
    <Combobox
      multiple
      allowFree
      label="Tags"
      options={["Food", "Fuel", "Home", "Travel"].map((name) => ({ value: name, label: name }))}
      defaultValue={["Food", "Birthday"]}
      placeholder="Add a tag"
      className="max-w-md"
    />
  );
}

/** The app fetches the rows for `onQueryChange` and sets `filter` to `false`. */
function FromTheServer() {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState({ query: "", options: cities.slice(0, 4) });
  useEffect(() => {
    const words = query.toLocaleLowerCase("tr");
    const timer = setTimeout(
      () => setAnswer({ query, options: cities.filter((city) => city.value.includes(words)).slice(0, 4) }),
      600,
    );
    return () => clearTimeout(timer);
  }, [query]);
  return (
    <Combobox
      label="Address"
      options={answer.options}
      loading={answer.query !== query}
      onQueryChange={setQuery}
      filter={false}
      placeholder="Search a place"
      className="max-w-80"
    />
  );
}

function WithError() {
  return <Combobox label="Departure" options={cities} required placeholder="Search a city" error="Pick a city from the list." className="max-w-80" />;
}

function Disabled() {
  return (
    <div className="grid max-w-md gap-5">
      <Combobox label="Fixed city" options={cities} defaultValue="bursa" disabled />
      <Combobox multiple label="Fixed people" options={people} defaultValue={["deniz"]} disabled />
    </div>
  );
}

export default {
  use: "A choice out of so many that searching is faster than scrolling, or several choices at once.",
  examples: { Default, Chosen, Several, ManyChosen, Groups, OwnWords, FromTheServer, WithError, Disabled },
  keys: [
    ["Letters", "Narrow the list down"],
    ["Arrow up and down", "Walk the rows"],
    ["Enter", "Picks the row"],
    ["Escape", "Closes the list, then empties the field"],
    ["Backspace", "Takes back the last chip when nothing is typed"],
    ["Arrow left and right", "Walk the chips"],
  ],
} satisfies Doc;
