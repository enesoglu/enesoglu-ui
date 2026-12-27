import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { Pagination } from "../../ui/pagination";

/** The current page carries the dot; the ends are still arrows at the ends. */
function Default() {
  const [page, setPage] = useState(5);
  return (
    <Pagination label="Receipt pages" page={page} pageCount={12} onPageChange={setPage} />
  );
}

/** With `hrefFor` every page is a real link. */
function Links() {
  return (
    <Pagination
      label="Month pages"
      page={4}
      pageCount={12}
      hrefFor={(page) => `#/month/${page}`}
    />
  );
}

/** On the first page the way back is still; on the last page the way forward. */
function TheEnds() {
  return (
    <div className="grid gap-10">
      <Pagination label="First page" page={1} pageCount={9} onPageChange={() => {}} />
      <Pagination label="Last page" page={9} pageCount={9} onPageChange={() => {}} />
    </div>
  );
}

/** Few pages: every number is drawn, no gaps. */
function FewPages() {
  const [page, setPage] = useState(2);
  return <Pagination label="Store pages" page={page} pageCount={4} onPageChange={setPage} />;
}

/** One page: there is nothing to walk through, so nothing is drawn. */
function OnePage() {
  return (
    <div className="border-y border-line py-6 text-center text-base text-quiet">
      <Pagination label="One page" page={1} pageCount={1} onPageChange={() => {}} />
      The only page there is.
    </div>
  );
}

export default {
  use: "Walking through many rows or many months, one page at a time.",
  examples: { Default, Links, TheEnds, FewPages, OnePage },
  keys: [
    ["Tab", "Goes to the next page control"],
    ["Enter", "Walks to the page"],
  ],
} satisfies Doc;
