import type { Doc } from "../../showcase/doc";
import { Link } from "../../ui/link";

/** The underline is the colour of a list line and turns to ink when pointed at. */
function InASentence() {
  return (
    <p className="max-w-[65ch] text-lg/7">
      Receipts are read by hand for now; read about{" "}
      <Link href="#/navigation/link">how a receipt is checked</Link> before you
      send one. The address of the source code is{" "}
      <Link href="https://github.com" external>
        github.com
      </Link>
      .
    </p>
  );
}

/** Quiet grey words beside others of their kind; still ink when pointed at. */
function Quiet() {
  return (
    <p className="text-lg/7 text-quiet">
      Already checked?{" "}
      <Link href="#/navigation/link" quiet>
        Look at the last one
      </Link>
      .
    </p>
  );
}

/** The link of a router, with its own element in place of `<a>`. */
function ARouter() {
  const RouterLink = ({ to, ...rest }: { to: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a {...rest} data-to={to} href={to} />
  );
  return (
    <p className="text-lg/7">
      <Link render={<RouterLink to="/about" />}>About the app</Link>
    </p>
  );
}

/** A long word breaks instead of pushing the line wide. */
function LongWord() {
  return (
    <p className="max-w-64 text-lg/7">
      The longest word is{" "}
      <Link href="#/compare">Haushaltsausgabenzusammenfassungen</Link>, and it wraps.
    </p>
  );
}

export default {
  use: "One place to go, inside a sentence. For rows of places use the link list; for the sections of an app use its navigation.",
  examples: { InASentence, Quiet, ARouter, LongWord },
  keys: [
    ["Tab", "Goes to the next link"],
    ["Enter", "Opens it"],
  ],
} satisfies Doc;
