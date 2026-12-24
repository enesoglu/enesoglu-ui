import { useState, type ReactNode } from "react";
import components, { type ComponentDoc } from "virtual:component-props";
import { Icon } from "../brand/icon";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { IconButton } from "../ui/icon-button";
import { ErrorBoundary } from "./error-boundary";
import { exampleSource } from "./example-source";
import { itemOf, pageOf, sentence, type Page } from "./pages";

/** A row of the page: what it is at the left, the thing itself at the right. */
function Row({ title, note, children }: { title: ReactNode; note?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid gap-x-10 gap-y-6 border-t border-line py-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:py-10 xl:grid-cols-[17rem_minmax(0,1fr)]">
      <div className="min-w-0">
        <h2 className="text-xl/6 font-extrabold tracking-[-0.02em] break-words">{title}</h2>
        {note && <p className="mt-2 max-w-[65ch] text-base text-quiet">{note}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** A name and what belongs to it, inside a row. */
function Entry({ name, children }: { name: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-x-6 gap-y-1 border-t border-line py-4 first:border-t-0 first:pt-0 md:grid-cols-[11rem_minmax(0,1fr)]">
      <dt className="text-base font-bold break-words">{name}</dt>
      <dd className="min-w-0 text-base">{children}</dd>
    </div>
  );
}

function Code({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-start gap-2 border-s-2 border-line ps-4">
      <pre
        tabIndex={0}
        role="region"
        aria-label={label}
        className={cn("min-w-0 flex-1 overflow-x-auto py-2.5 font-mono text-sm/6 text-ink", focusRing)}
      >
        <code>{code}</code>
      </pre>
      <IconButton
        size="small"
        aria-label={`${copied ? "Copied" : "Copy"}: ${label}`}
        onClick={() => navigator.clipboard.writeText(code).then(() => setCopied(true), () => setCopied(false))}
        onBlur={() => setCopied(false)}
      >
        <Icon name={copied ? "check" : "copy"} size={18} />
      </IconButton>
    </div>
  );
}

function Example({ page, name, open }: { page: Page; name: string; open: boolean }) {
  const [shown, setShown] = useState(open);
  const { code, note } = exampleSource(page.source, name);
  const Live = page.doc.examples[name];
  const title = sentence(name);
  return (
    <Row title={title} note={note.replaceAll("`", "")}>
      <div data-example={name}>
        <ErrorBoundary>
          <Live />
        </ErrorBoundary>
      </div>
      <button
        type="button"
        aria-expanded={shown}
        aria-label={`Code of ${title}`}
        onClick={() => setShown(!shown)}
        className={cn(
          "mt-6 inline-flex min-h-target cursor-pointer items-center gap-2 rounded-control text-base font-medium text-quiet hover:text-ink",
          focusRing,
        )}
      >
        Code
        <Icon name={shown ? "up" : "down"} size={16} />
      </button>
      {shown && (
        <div className="mt-2">
          <Code code={code} label={`${title} code`} />
        </div>
      )}
    </Row>
  );
}

function Props({ component }: { component: ComponentDoc }) {
  const inherits = component.inherits.join("; ");
  return (
    <Row title={`${component.component} props`} note={inherits && `Also takes everything of ${inherits}.`}>
      {component.props.length > 0 ? (
        <dl>
          {component.props.map((prop) => (
            <Entry
              key={prop.name}
              name={
                <>
                  {prop.name}
                  {prop.required && <span className="ms-2 text-sm font-medium text-quiet">Required</span>}
                </>
              }
            >
              <p>{prop.doc.replaceAll("`", "") || (prop.name === "className" ? "Classes for the outer element." : "")}</p>
              <p className="mt-1 font-mono text-sm/5 break-words text-quiet">
                {prop.type}
                {prop.default && ` = ${prop.default}`}
              </p>
            </Entry>
          ))}
        </dl>
      ) : (
        <p className="text-base text-quiet">No props of its own.</p>
      )}
    </Row>
  );
}

export function ComponentPage({ page }: { page: Page }) {
  const { doc, item } = page;
  const needs = (item.registryDependencies ?? []).map((name) => name.replace("@enesoglu/", ""));
  return (
    <article>
      <p className="text-lg/6 font-medium text-quiet">{sentence(page.group)}</p>
      <h1
        tabIndex={-1}
        className="mt-2 text-[clamp(2.75rem,8vw,5rem)]/[1.05] font-extrabold tracking-[-0.03em] break-words outline-none"
      >
        {page.title}
      </h1>
      <p className="mt-4 max-w-[60ch] text-lg/7 text-quiet">{doc.use}</p>
      <div className="mt-8 mb-12">
        <Code code={`npx shadcn@latest add @enesoglu/${page.name}`} label="Install command" />
      </div>
      {Object.keys(doc.examples).map((name, index) => (
        <Example key={name} page={page} name={name} open={index === 0} />
      ))}
      {item.files
        .flatMap((file) => components[file] ?? [])
        .map((component) => (
          <Props key={component.component} component={component} />
        ))}
      <Row title="Keyboard">
        {doc.keys.length > 0 ? (
          <dl>
            {doc.keys.map(([key, does]) => (
              <Entry key={key + does} name={key}>
                {does}
              </Entry>
            ))}
          </dl>
        ) : (
          <p className="text-base text-quiet">Nothing to focus: it is read, not used.</p>
        )}
      </Row>
      <Row title="Installs" note={item.description}>
        <dl>
          <Entry name="Files">
            {item.files.map((file) => (
              <p key={file} className="font-mono text-sm/6 break-words">
                {file}
              </p>
            ))}
          </Entry>
          {item.dependencies && <Entry name="Packages">{item.dependencies.join(", ")}</Entry>}
          {needs.length > 0 && (
            <Entry name="Comes with">
              <span className="flex flex-wrap items-center gap-x-5 md:-mt-2.5">
                {needs.map((name) => {
                  const target = pageOf(name);
                  const title = itemOf(name)?.title ?? name;
                  return target ? (
                    <a
                      key={name}
                      href={`#/${target.path}`}
                      className={cn(
                        "inline-flex min-h-target min-w-target items-center rounded-control underline decoration-line decoration-2 underline-offset-4 hover:decoration-ink",
                        focusRing,
                      )}
                    >
                      {title}
                    </a>
                  ) : (
                    <span key={name} className="inline-flex min-h-target items-center text-quiet">
                      {title}
                    </span>
                  );
                })}
              </span>
            </Entry>
          )}
        </dl>
      </Row>
    </article>
  );
}
