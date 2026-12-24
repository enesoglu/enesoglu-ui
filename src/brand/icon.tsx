import type { SVGProps } from "react";
import { cn } from "../lib/utils";

/**
 * The enesoglu UI icons: 24 px stroke drawings on a 24 px grid, stroke width
 * 2.4, round caps and joins. System-owned: apps never edit the paths.
 */

const circle = (x: number, y: number, r: number) =>
  `M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}A${r} ${r} 0 0 1 ${x - r} ${y}Z`;

export const iconPaths = {
  down: "M5 9L12 16L19 9",
  right: "M9 5L16 12L9 19",
  left: "M15 5L8 12L15 19",
  plus: "M12 4V20M4 12H20",
  minus: "M4 12H20",
  x: "M5 5L19 19M19 5L5 19",
  check: "M4 12.5L9.5 18L20 6.5",
  search: circle(10.5, 10.5, 6.5) + "M15.5 15.5L20.5 20.5",
  menu: "M3 7H21M3 17H21",
  dots: circle(4.5, 12, 0.6) + circle(12, 12, 0.6) + circle(19.5, 12, 0.6),
  upload: "M12 16V4M6.5 9.5L12 4L17.5 9.5M4 20H20",
  download: "M12 4V16M6.5 10.5L12 16L17.5 10.5M4 20H20",
  camera: "M3 7H7L9 4H15L17 7H21V19H3Z" + circle(12, 13, 3.5),
  trash: "M4 6H20M9 6V3H15V6M6 6L7 21H17L18 6",
  copy: "M8 8H20V20H8ZM16 8V4H4V16H8",
  edit: "M4 20L5 15L16 4L20 8L9 19Z",
  sound: "M4 9V15H8L13 20V4L8 9ZM17 9A4 4 0 0 1 17 15",
  mute: "M4 9V15H8L13 20V4L8 9ZM17 9.5L22 14.5M22 9.5L17 14.5",
  filter: "M3 6H21M7 12H17M10.5 18H13.5",
  flag: "M5 21V4H18L15 8.5L18 13H5",
  gear:
    circle(12, 12, 3.4) +
    circle(12, 12, 8) +
    "M12 1.5V4M12 20V22.5M1.5 12H4M20 12H22.5",
  lock: "M5 11H19V21H5ZM8 11V7A4 4 0 0 1 16 7V11",
  file: "M5 3H14L19 8V21H5ZM14 3V8H19",
  image: "M3 4H21V20H3ZM3 17L9 11L14 16L16.5 13.5L21 18" + circle(16, 8.5, 1.2),
  link: "M9 15L15 9M10 6L12 4A4.5 4.5 0 0 1 19 11L17 13M14 18L12 20A4.5 4.5 0 0 1 5 13L7 11",
  globe: circle(12, 12, 9) + "M3 12H21M12 3A14 14 0 0 1 12 21M12 3A14 14 0 0 0 12 21",
  user: circle(12, 8, 4) + "M4 21A8 8 0 0 1 20 21",
  alert: "M12 3L22 20H2ZM12 9.5V14M12 17V17.2",
  phone: "M7 2H17V22H7ZM11 19H13",
  undo: "M9 5L4 10L9 15M4 10H14A6 6 0 0 1 14 20H9",
  clock: circle(12, 12, 9) + "M12 7V12L15.5 14",
  full: "M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15",
} as const;

export type IconName = keyof typeof iconPaths;

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  /** Which icon to draw. */
  name: IconName;
  /** Drawn size in pixels; icons are square. Defaults to 24. */
  size?: number;
  /** Stroke width, scaled from the 2.4 of a 24 px icon. Defaults to the 24 px value. */
  strokeWidth?: number;
}

export function Icon({ name, size = 24, strokeWidth, className, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={rest["aria-label"] ? undefined : true}
      className={cn("shrink-0", className)}
      {...rest}
    >
      <path
        d={iconPaths[name]}
        stroke="currentColor"
        strokeWidth={strokeWidth ?? (size / 24) * 2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
