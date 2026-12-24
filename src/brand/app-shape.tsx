import type { SVGProps } from "react";

/**
 * The six enesoglu marks: enesoglu plus one per app. System-owned: the path
 * data is copied from `brand/icons/{name}-dot.svg` and apps never edit it.
 *
 * The main shape is filled with `currentColor`, so it follows the theme
 * (`accent-text` inside an app, `ink` on enesoglu.com). Partner colours are
 * part of the mark and never change: rolla carries its yellow dot, relay its
 * orange cable.
 */

export type AppName = "enesoglu" | "rolla" | "receipt" | "qr" | "cv" | "relay";

type Mark = {
  /** SVG viewBox, exactly as in the source file. */
  viewBox: string;
  /** Paths filled with the theme colour. */
  main: string[];
  /** Paths that keep their own colour: [d, fill]. */
  partner?: [string, string][];
};

const marks: Record<AppName, Mark> = {
  enesoglu: {
    viewBox: "0 0 100 100",
    main: ["M0 50A50 50 0 0 1 100 50A50 50 0 0 1 0 50Z"],
  },
  rolla: {
    viewBox: "20 0 60 100",
    main: ["M20 30A30 30 0 1 1 60 58.28V68H40V40H50A10 10 0 1 0 40 30Z"],
    partner: [["M37 87A13 13 0 0 1 63 87A13 13 0 0 1 37 87Z", "#FFC71F"]],
  },
  receipt: {
    viewBox: "13 0 74 100",
    main: [
      "M13 0H87V100L74.7 86L62.3 100L50 86L37.7 100L25.3 86L13 100ZM28 18H52V29H28ZM28 42H72V53H28Z",
    ],
  },
  qr: {
    viewBox: "0 0 100 100",
    main: [
      "M0 0H100V100H0ZM18 18H82V82H18Z",
      "M34 34H66V66H34Z",
    ],
  },
  cv: {
    viewBox: "10 0 80 100",
    main: [
      "M10 0H62L90 28V100H10ZM36 40A14 14 0 0 0 64 40A14 14 0 0 0 36 40ZM28 66H72V79H28Z",
    ],
  },
  relay: {
    viewBox: "0 0 127.78 100",
    main: [
      "M14.81 0H62.96A14.81 14.81 0 0 1 77.78 14.81V44.44A14.81 14.81 0 0 1 62.96 59.26H14.81A14.81 14.81 0 0 1 0 44.44V14.81A14.81 14.81 0 0 1 14.81 0ZM14.81 11.11H62.96A3.70 3.70 0 0 1 66.67 14.81V44.44A3.70 3.70 0 0 1 62.96 48.15H14.81A3.70 3.70 0 0 1 11.11 44.44V14.81A3.70 3.70 0 0 1 14.81 11.11ZM101.85 1.85H116.67A11.11 11.11 0 0 1 127.78 12.96V53.7A11.11 11.11 0 0 1 116.67 64.81H101.85A11.11 11.11 0 0 1 90.74 53.7V12.96A11.11 11.11 0 0 1 101.85 1.85Z",
    ],
    partner: [
      [
        "M33.33 59.26V72.22A27.78 27.78 0 0 0 61.11 100H87.04A27.78 27.78 0 0 0 114.81 72.22V64.81H103.7V72.22A16.67 16.67 0 0 1 87.04 88.89H61.11A16.67 16.67 0 0 1 44.44 72.22V59.26Z",
        "#EE6530",
      ],
    ],
  },
};

export interface AppShapeProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  /** Which mark to draw. */
  app: AppName;
  /** Drawn height in pixels; width follows the mark's own ratio. */
  height?: number;
}

export function AppShape({ app, height = 34, ...rest }: AppShapeProps) {
  const mark = marks[app];
  return (
    <svg
      viewBox={mark.viewBox}
      height={height}
      fill="none"
      aria-hidden={rest["aria-label"] ? undefined : true}
      {...rest}
    >
      {mark.main.map((d) => (
        <path key={d} d={d} fill="currentColor" fillRule="evenodd" />
      ))}
      {mark.partner?.map(([d, fill]) => (
        <path key={d} d={d} fill={fill} fillRule="evenodd" />
      ))}
    </svg>
  );
}
