import { Icon } from "../brand/icon";
import { cn } from "../lib/utils";
import { ErrorBoundary } from "./error-boundary";
import { groups, pages, sentence, type Page } from "./pages";

function Cell({ page }: { page: Page }) {
  const Preview = page.doc.preview ?? Object.values(page.doc.examples)[0];
  return (
    <li
      className={cn(
        "group relative flex min-w-0 flex-col border-t border-line pt-4 pb-10",
        page.doc.wide && "col-span-full",
      )}
    >
      <a
        href={`#/${page.path}`}
        className="flex min-h-target items-center justify-between gap-3 text-lg/6 font-extrabold outline-none after:absolute after:inset-0 after:rounded-control focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-ink"
      >
        {page.title}
        <Icon name="right" size={18} className="text-quiet group-hover:text-ink" />
      </a>
      {/* only to look at: the page itself is where it can be used */}
      <div inert className="mt-3 max-h-80 min-w-0 overflow-hidden p-0.5">
        <ErrorBoundary>
          <Preview />
        </ErrorBoundary>
      </div>
    </li>
  );
}

export function Overview() {
  return (
    <>
      <h1
        tabIndex={-1}
        className="text-[clamp(2.75rem,9vw,7rem)]/none font-extrabold tracking-[-0.03em] outline-none"
      >
        <span className="text-fixed">enesoglu</span>-ui
      </h1>
      <p className="mt-5 max-w-[60ch] text-lg/7 text-quiet">
        {pages.length} parts for the enesoglu apps. Every page shows the states, the code, the props and the keys.
      </p>
      {groups.map((group) => (
        <section key={group} aria-labelledby={`group-${group}`} className="mt-16">
          <h2 id={`group-${group}`} className="mb-6 text-3xl/8 font-extrabold tracking-[-0.03em]">
            {sentence(group)}
          </h2>
          <ul className="grid grid-flow-row-dense grid-cols-[repeat(auto-fill,minmax(min(17rem,100%),1fr))] gap-x-10 border-b border-line">
            {pages
              .filter((page) => page.group === group)
              .map((page) => (
                <Cell key={page.path} page={page} />
              ))}
          </ul>
        </section>
      ))}
    </>
  );
}
