import type { Doc } from "../../showcase/doc";
import { Avatar, AvatarGroup } from "../../ui/avatar";

const picture =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72"><rect width="72" height="72" fill="#6b6b6b"/><circle cx="36" cy="28" r="13" fill="#fff"/><circle cx="36" cy="72" r="26" fill="#fff"/></svg>',
  );

/** The initials stand in until the picture is there, and when it cannot be loaded. */
function Default() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar name="Ada Lovelace" src={picture} />
      <Avatar name="Grace Hopper" />
      <Avatar name="Alan Turing" src="data:image/png;base64,broken" />
    </div>
  );
}

function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar name="Ada Lovelace" size="small" />
      <Avatar name="Ada Lovelace" />
      <Avatar name="Ada Lovelace" size="large" />
    </div>
  );
}

/** Beside the written name it only decorates. */
function WithName() {
  return (
    <p className="flex items-center gap-3 text-[17px] font-bold">
      <Avatar name="ışık ince" locale="tr" decorative />
      Işık İnce
    </p>
  );
}

/** What does not fit becomes a number. */
function Group() {
  return (
    <AvatarGroup aria-label="Players" max={3}>
      {["Ada Lovelace", "Grace Hopper", "Alan Turing", "Edsger Dijkstra", "Barbara Liskov", "Donald Knuth"].map((name) => (
        <Avatar key={name} name={name} />
      ))}
    </AvatarGroup>
  );
}

export default {
  use: "Shows who it is about. For a thing or an app, use its icon.",
  examples: { Default, Sizes, WithName, Group },
  keys: [],
} satisfies Doc;
