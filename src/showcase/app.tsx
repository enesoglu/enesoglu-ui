import { useEffect, useRef, useState } from "react";
import { AppShape } from "../brand/app-shape";
import { Icon } from "../brand/icon";
import { ThemeDot } from "../brand/theme-dot";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { Button } from "../ui/button";
import { Dot } from "../ui/dot";
import { TextField } from "../ui/text-field";
import { ComponentPage } from "./component-page";
import { Overview } from "./overview";
import { groups, pages, sentence, type Page } from "./pages";
import { apps, inFrame, useApp, useRoute } from "./settings";

/** Parts whose name has every word; without one, those that mention every word. */
function search(query: string): Page[] {
  const words = query.toLowerCase().split(/\s+/);
  const having = (text: (page: Page) => string) =>
    pages.filter((page) => words.every((word) => text(page).toLowerCase().includes(word)));
  const named = having((page) => `${page.title} ${page.name}`);
  return named.length > 0 ? named : having((page) => `${page.group} ${page.doc.use} ${page.item.description}`);
}

const choice = (current: boolean) =>
  cn(
    "min-h-target min-w-target cursor-pointer items-center gap-2 rounded-control text-base",
    current ? "font-extrabold text-ink" : "font-medium text-quiet hover:text-ink",
    focusRing,
  );

function NavLink({ path, route, children }: { path: string; route: string; children: string }) {
  const current = path === route;
  return (
    <a href={`#/${path}`} aria-current={current ? "page" : undefined} className={cn("flex", choice(current))}>
      {current && <Dot />}
      {children}
    </a>
  );
}

function Navigation({ route }: { route: string }) {
  const [query, setQuery] = useState("");
  const found = search(query);
  return (
    <nav aria-label="Parts">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          if (query && found[0]) location.hash = `#/${found[0].path}`;
        }}
      >
        <TextField
          type="search"
          aria-label="Search the parts"
          placeholder="Search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          start={<Icon name="search" size={18} className="text-quiet" />}
        />
      </form>
      <div className="mt-4">
        {!query && (
          <NavLink path="" route={route}>
            Overview
          </NavLink>
        )}
        {groups
          .filter((group) => found.some((page) => page.group === group))
          .map((group) => (
            <div key={group} className="mt-6">
              <h2 id={`nav-${group}`} className="border-b border-line pb-2 text-sm font-medium text-ink">
                {sentence(group)}
              </h2>
              <ul aria-labelledby={`nav-${group}`} className="mt-1">
                {found
                  .filter((page) => page.group === group)
                  .map((page) => (
                    <li key={page.path}>
                      <NavLink path={page.path} route={route}>
                        {page.title}
                      </NavLink>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        <p role="status" className="mt-4 text-base text-quiet">
          {found.length === 0 && `Nothing is called “${query}”.`}
        </p>
      </div>
    </nav>
  );
}

/** The same page in a real 390 px window, so breakpoints and overlays are those of a phone. */
function PhoneFrame({ route }: { route: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const copy = () => {
    const { theme, app } = document.documentElement.dataset;
    const inner = frame.current?.contentDocument?.documentElement;
    if (inner) Object.assign(inner.dataset, theme && { theme }, app && { app });
  };
  useEffect(() => {
    const observer = new MutationObserver(copy);
    observer.observe(document.documentElement, { attributeFilter: ["data-theme", "data-app"] });
    return () => observer.disconnect();
  }, []);
  return (
    <iframe
      ref={frame}
      onLoad={copy}
      src={`${location.pathname}?frame#/${route}`}
      title="Phone view, 390 pixels wide"
      className="mx-auto block h-[844px] w-[392px] rounded-window border border-line bg-paper"
    />
  );
}

export function App() {
  const route = useRoute();
  const [app, setApp] = useApp();
  const [phone, setPhone] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const main = useRef<HTMLElement>(null);
  const page = pages.find((candidate) => candidate.path === route);

  const lastRoute = useRef(route);
  useEffect(() => {
    document.title = page ? `${page.title} | enesoglu-ui` : "enesoglu-ui";
    if (lastRoute.current === route) return;
    lastRoute.current = route;
    setMenuOpen(false);
    window.scrollTo(0, 0);
    main.current?.querySelector("h1")?.focus({ preventScroll: true });
  }, [route, page]);

  const content = page ? (
    <ComponentPage key={page.path} page={page} />
  ) : route === "" ? (
    <Overview />
  ) : (
    <h1 tabIndex={-1} className="text-5xl/none font-extrabold tracking-[-0.03em] outline-none">
      There is no such part
    </h1>
  );

  if (inFrame) {
    return (
      <main ref={main} className="px-5 pt-8 pb-20">
        {content}
      </main>
    );
  }

  return (
    <>
      <header className="sticky top-0 z-sticky flex flex-wrap items-center gap-x-6 border-b border-line bg-paper px-5 py-2 lg:h-18 lg:flex-nowrap lg:px-10 lg:py-0">
        <a href="#/" className={cn("inline-flex min-h-target items-center text-xl/8 font-extrabold tracking-[-0.025em]", focusRing)}>
          enesoglu-ui
        </a>
        <div className="ms-auto flex items-center gap-x-4 lg:order-last lg:ms-0">
          <ThemeDot size={16} />
          <span className="-me-4 lg:hidden">
            <Button kind="quiet" size="small" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
              <Icon name={menuOpen ? "x" : "menu"} size={20} />
              Parts
            </Button>
          </span>
        </div>
        <div role="group" aria-label="App colour" className="-ms-2.5 flex w-full items-center lg:ms-auto lg:w-auto">
          {apps.map((name) => (
            <button
              key={name}
              type="button"
              data-app={name}
              aria-pressed={name === app}
              aria-label={name}
              onClick={() => setApp(name)}
              className={cn("inline-flex justify-center px-2.5", choice(name === app))}
            >
              <AppShape app={name} height={18} className="text-accent-text" />
              {name === app && name}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Width" className="hidden items-center gap-4 lg:flex">
          {[false, true].map((value) => (
            <button
              key={String(value)}
              type="button"
              aria-pressed={phone === value}
              onClick={() => setPhone(value)}
              className={cn("inline-flex justify-center", choice(phone === value))}
            >
              {phone === value && <Dot />}
              {value ? "390" : "Full"}
            </button>
          ))}
        </div>
      </header>
      <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
        <div
          className={cn(
            "px-5 py-6 lg:sticky lg:top-18 lg:block lg:h-[calc(100vh-4.5rem)] lg:overflow-y-auto lg:border-e lg:border-line lg:py-8 lg:ps-10 lg:pe-6",
            !menuOpen && "hidden",
          )}
        >
          <Navigation route={route} />
        </div>
        <main ref={main} className={cn("min-w-0 px-5 pt-8 pb-24 lg:block lg:px-14 lg:pt-14", menuOpen && "hidden")}>
          <div className="mx-auto max-w-280">{phone ? <PhoneFrame key={route} route={route} /> : content}</div>
        </main>
      </div>
    </>
  );
}
