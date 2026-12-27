import type { SVGProps } from "react";
import type { AppName } from "./app-shape";
import { addressLogos } from "./address-logo-data";

/**
 * The enesoglu wordmark: the address with its dot. Inside an app the changing
 * part and the dot take the app colour and the dot becomes the app shape.
 * System-owned: the lettering is the brand's own drawing and apps never edit
 * it.
 *
 * The changing part and the dot are filled with `currentColor` — set
 * `text-accent-text` on the page or the logo itself. The fixed part is always
 * `ink`, which is white in the dark theme. Partner colours (rolla's yellow,
 * relay's orange) are part of the mark and never change.
 */

export interface AddressLogoProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  /** Which address to draw: enesoglu itself, or an app subdomain. */
  app?: AppName;
  /** Drawn height in pixels; width follows the wordmark's own ratio. */
  height?: number;
}

export function AddressLogo({ app = "enesoglu", height = 32, ...rest }: AddressLogoProps) {
  const mark = addressLogos[app];
  return (
    <svg
      viewBox={mark.viewBox}
      height={height}
      fill="none"
      role="img"
      aria-label={rest["aria-label"] ?? mark.label}
      {...rest}
    >
      {mark.name && <path d={mark.name} fill="currentColor" />}
      <g transform={mark.dot.transform}>
        {mark.dot.paths.map((path) => (
          <path
            key={path.d}
            d={path.d}
            fill={path.partner ?? "currentColor"}
            fillRule="evenodd"
          />
        ))}
      </g>
      <g transform={mark.enesoglu.transform ?? undefined}>
        <path d={mark.enesoglu.d} fill="var(--color-ink)" />
      </g>
    </svg>
  );
}
