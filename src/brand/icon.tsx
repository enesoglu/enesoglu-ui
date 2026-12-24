import type { SVGProps } from "react";
import { cn } from "../lib/utils";

/**
 * The enesoglu UI icons: 24 px stroke drawings on a 24 px grid, stroke width
 * 2.4, round caps and joins. A name says what is drawn, or what it stands for
 * in every app. System-owned: apps never edit the paths.
 */

const circle = (x: number, y: number, r: number) =>
  `M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}A${r} ${r} 0 0 1 ${x - r} ${y}Z`;

/** A solid dot: the point in the middle fills the hole that so small a ring leaves. */
const dot = (x: number, y: number, r = 0.6) => `${circle(x, y, r)}M${x} ${y}h0.01`;

export const iconPaths = {
  // arrows
  up: "M5 15L12 8L19 15",
  down: "M5 9L12 16L19 9",
  left: "M15 5L8 12L15 19",
  right: "M9 5L16 12L9 19",
  first: "M18 5L11 12L18 19M6 5V19",
  last: "M6 5L13 12L6 19M18 5V19",
  "arrow-up": "M12 20V4M5 11L12 4L19 11",
  "arrow-down": "M12 4V20M5 13L12 20L19 13",
  "arrow-left": "M20 12H4M11 5L4 12L11 19",
  "arrow-right": "M4 12H20M13 5L20 12L13 19",
  sort: "M7 9.5L12 4.5L17 9.5M7 14.5L12 19.5L17 14.5",
  swap: "M4 8H20M16 4L20 8L16 12M20 16H4M8 12L4 16L8 20",
  external: "M13 4H20V11M20 4L11 13M9 5H4V20H19V15",
  undo: "M9 5L4 10L9 15M4 10H14A6 6 0 0 1 14 20H9",
  redo: "M15 5L20 10L15 15M20 10H10A6 6 0 0 0 10 20H15",
  refresh: "M20 4V9H15M20 9A8.5 8.5 0 1 0 20.5 13",
  "trend-up": "M3 17L9 11L13 15L21 7M15 7H21V13",
  "trend-down": "M3 7L9 13L13 9L21 17M15 17H21V11",

  // actions
  plus: "M12 4V20M4 12H20",
  minus: "M4 12H20",
  x: "M5 5L19 19M19 5L5 19",
  check: "M4 12.5L9.5 18L20 6.5",
  search: circle(10.5, 10.5, 6.5) + "M15.5 15.5L20.5 20.5",
  "zoom-in": circle(10.5, 10.5, 6.5) + "M15.5 15.5L20.5 20.5M10.5 8V13M8 10.5H13",
  "zoom-out": circle(10.5, 10.5, 6.5) + "M15.5 15.5L20.5 20.5M8 10.5H13",
  upload: "M12 16V4M6.5 9.5L12 4L17.5 9.5M4 20H20",
  download: "M12 4V16M6.5 10.5L12 16L17.5 10.5M4 20H20",
  trash: "M4 6H20M9 6V3H15V6M6 6L7 21H17L18 6",
  copy: "M8 8H20V20H8ZM16 8V4H4V16H8",
  paste: "M9 5H5V21H19V5H15M9 3H15V7H9Z",
  edit: "M4 20L5 15L16 4L20 8L9 19Z",
  save: "M4 4H16L20 8V20H4ZM8 4V9H15V4M8 20V14H16V20",
  send: "M21 3L3 10L10 14L14 21ZM21 3L10 14",
  share: circle(18, 5, 2.6) + circle(6, 12, 2.6) + circle(18, 19, 2.6) + "M8.4 10.6L15.6 6.4M8.4 13.4L15.6 17.6",
  print: "M7 9V3H17V9M7 17H3V9H21V17H17M7 14H17V21H7Z",
  crop: "M7 2V17H22M2 7H17V22",
  drag: [5, 12, 19].map((y) => dot(9, y) + dot(15, y)).join(""),
  login: "M14 4H20V20H14M4 12H15M10.5 7.5L15 12L10.5 16.5",
  logout: "M10 4H4V20H10M9 12H20M15.5 7.5L20 12L15.5 16.5",
  full: "M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15",
  shrink: "M9 4V9H4M20 9H15V4M15 20V15H20M4 15H9V20",

  // menus and views
  menu: "M3 7H21M3 17H21",
  dots: dot(4.5, 12) + dot(12, 12) + dot(19.5, 12),
  more: dot(12, 4.5) + dot(12, 12) + dot(12, 19.5),
  filter: "M3 6H21M7 12H17M10.5 18H13.5",
  settings: "M3 7H11M17 7H21M3 17H7M13 17H21" + circle(14, 7, 3) + circle(10, 17, 3),
  gear:
    circle(12, 12, 3.4) +
    circle(12, 12, 8) +
    "M12 1.5V4M12 20V22.5M1.5 12H4M20 12H22.5",
  list: "M9 6H21M9 12H21M9 18H21" + dot(4, 6) + dot(4, 12) + dot(4, 18),
  grid: "M4 4H10V10H4ZM14 4H20V10H14ZM4 14H10V20H4ZM14 14H20V20H14Z",
  table: "M3 4H21V20H3ZM3 10H21M3 15H21M10 10V20",
  columns: "M3 4H21V20H3ZM12 4V20",
  sidebar: "M3 4H21V20H3ZM9 4V20",
  command: "M9 9H15V15H9ZM9 9H6.5A2.5 2.5 0 1 1 9 6.5ZM15 9V6.5A2.5 2.5 0 1 1 17.5 9ZM15 15H17.5A2.5 2.5 0 1 1 15 17.5ZM9 15V17.5A2.5 2.5 0 1 1 6.5 15Z",

  // state
  info: circle(12, 12, 9) + "M12 11V16.5M12 7.5V7.7",
  help: circle(12, 12, 9) + "M9.3 9.5A2.7 2.7 0 1 1 12 12.5V13.5M12 16.8V17",
  alert: "M12 3L22 20H2ZM12 9.5V14M12 17V17.2",
  done: circle(12, 12, 9) + "M8 12.5L11 15.5L16 9.5",
  failed: circle(12, 12, 9) + "M9 9L15 15M15 9L9 15",
  blocked: circle(12, 12, 9) + "M5.7 5.7L18.3 18.3",
  bell: "M6 17V10A6 6 0 0 1 18 10V17M3.5 17H20.5M10 21H14",
  "bell-off": "M18 13V10A6 6 0 0 0 8.5 5.1M6 10V17H17M10 21H14M3 3L21 21",
  eye: "M2 12A11.5 11.5 0 0 1 22 12A11.5 11.5 0 0 1 2 12Z" + circle(12, 12, 3),
  "eye-off": "M6.5 7A12 12 0 0 0 2 12A11.5 11.5 0 0 0 17 17.2M10.5 6.4A11.5 11.5 0 0 1 22 12A12 12 0 0 1 20.2 14.4M3 3L21 21",
  lock: "M5 11H19V21H5ZM8 11V7A4 4 0 0 1 16 7V11",
  unlock: "M5 11H19V21H5ZM8 11V7A4 4 0 0 1 15.6 5.3",
  key: circle(7.5, 16.5, 4) + "M10.4 13.6L20 4M16 8L19 11",
  shield: "M12 3L20 6V11.5A10 10 0 0 1 12 21A10 10 0 0 1 4 11.5V6Z",

  // marks
  star: "M12 3L14.7 8.9L21 9.6L16.3 13.9L17.6 20.2L12 17L6.4 20.2L7.7 13.9L3 9.6L9.3 8.9Z",
  heart: "M12 20.5L4.2 12.6A4.8 4.8 0 0 1 11 5.8L12 6.8L13 5.8A4.8 4.8 0 0 1 19.8 12.6Z",
  bookmark: "M6 3H18V21L12 16L6 21Z",
  pin: "M8 3H16M9.5 3V10L6 14.5H18L14.5 10V3M12 14.5V21.5",
  flag: "M5 21V4H18L15 8.5L18 13H5",
  tag: "M3 3H12L21 12L12 21L3 12Z" + dot(8, 8),
  hash: "M9.5 4L7.5 20M16.5 4L14.5 20M4 9H20.5M3.5 15H20",
  at: circle(12, 12, 3.8) + "M15.8 8.2V13A2.6 2.6 0 0 0 21 13V12A9 9 0 1 0 17 19.5",
  percent: circle(7, 7, 2.6) + circle(17, 17, 2.6) + "M19 5L5 19",

  // things
  home: "M3 11.5L12 3.5L21 11.5M5.5 9.5V20.5H18.5V9.5M10 20.5V14.5H14V20.5",
  mail: "M3 5H21V19H3ZM3 7L12 13.5L21 7",
  message: "M3 4H21V17H12L7 21V17H3Z",
  calendar: "M4 5H20V21H4ZM4 10.5H20M8 2.5V6M16 2.5V6",
  clock: circle(12, 12, 9) + "M12 7V12L15.5 14",
  history: "M4 4V9H9M4 9A9 9 0 1 1 3 12M12 7.5V12L15 14",
  sun: circle(12, 12, 4) + "M12 2V3.5M12 20.5V22M2 12H3.5M20.5 12H22M4.9 4.9L6 6M18 18L19.1 19.1M19.1 4.9L18 6M6 18L4.9 19.1",
  moon: "M20.5 14A9 9 0 1 1 10 3.5A7 7 0 0 0 20.5 14Z",
  user: circle(12, 8, 4) + "M4 21A8 8 0 0 1 20 21",
  users: circle(9, 8, 4) + "M2 21A7 7 0 0 1 16 21M15.5 4.3A4 4 0 0 1 15.5 11.7M18.5 15A7 7 0 0 1 22 21",
  file: "M5 3H14L19 8V21H5ZM14 3V8H19",
  folder: "M3 5H10L12 8H21V20H3Z",
  archive: "M3 4H21V9H3ZM5 9V20H19V9M10 13H14",
  attachment: "M20 11.5L12 19.5A5 5 0 0 1 5 12.5L13 4.5A3.4 3.4 0 0 1 17.8 9.3L10 17A1.6 1.6 0 0 1 7.7 14.7L14.5 8",
  image: "M3 4H21V20H3ZM3 17L9 11L14 16L16.5 13.5L21 18" + circle(16, 8.5, 1.2),
  camera: "M3 7H7L9 4H15L17 7H21V19H3Z" + circle(12, 13, 3.5),
  link: "M9 15L15 9M10 6L12 4A4.5 4.5 0 0 1 19 11L17 13M14 18L12 20A4.5 4.5 0 0 1 5 13L7 11",
  globe: circle(12, 12, 9) + "M3 12H21M12 3A14 14 0 0 1 12 21M12 3A14 14 0 0 0 12 21",
  place: "M12 21.5L6 14A7.5 7.5 0 1 1 18 14Z" + circle(12, 9.5, 2.5),
  store: "M5 11V20.5H19V11M3 9.5L5 3.5H19L21 9.5ZM10 20.5V15H14V20.5",
  cart: "M2 4H5L8 16H18.5L21 7.5H6" + dot(9, 20, 0.8) + dot(17.5, 20, 0.8),
  card: "M2.5 5H21.5V19H2.5ZM2.5 10H21.5M6.5 15H10",
  receipt: "M5 3H19V21L15.5 18.5L12 21L8.5 18.5L5 21ZM9 8H15M9 12.5H15",
  gift: "M3 8H21V12H3ZM5 12V21H19V12M12 8V21M12 8H8.5A2.5 2.5 0 1 1 12 5.5A2.5 2.5 0 1 1 15.5 8Z",
  book: "M12 6C9.5 4.3 6.5 4 3 4V19C6.5 19 9.5 19.3 12 21C14.5 19.3 17.5 19 21 19V4C17.5 4 14.5 4.3 12 6ZM12 6V21",
  code: "M8 6L2.5 12L8 18M16 6L21.5 12L16 18",
  terminal: "M3 4H21V20H3ZM7 9L10 12L7 15M12.5 15H17",
  qr: "M4 4H10V10H4ZM14 4H20V10H14ZM4 14H10V20H4ZM14 14H16M20 14V17H17M14 18V20H16M20 20V20.2",

  // devices
  phone: "M7 2H17V22H7ZM11 19H13",
  computer: "M4 4H20V15H4ZM2 20H22",
  keyboard: "M2 6H22V18H2ZM6 10V10.2M10 10V10.2M14 10V10.2M18 10V10.2M8 14.5H16",
  usb: "M8 10V3H16V10M5 10H19V16A5 5 0 0 1 14 21H10A5 5 0 0 1 5 16Z",
  plug: "M9 2.5V8M15 2.5V8M5 8H19V11A7 7 0 0 1 5 11ZM12 18V22",
  battery: "M2 7H19V17H2ZM22 11V13M6 11V13",
  wifi: "M2 9A14.5 14.5 0 0 1 22 9M5.5 13A9.5 9.5 0 0 1 18.5 13M9 16.8A4.5 4.5 0 0 1 15 16.8M12 20V20.2",
  cloud: "M7 19A4.5 4.5 0 0 1 6 10.1A6.5 6.5 0 0 1 18.5 11A4 4 0 0 1 18 19Z",
  database: "M4 6A8 3 0 0 1 20 6A8 3 0 0 1 4 6ZM4 6V18A8 3 0 0 0 20 18V6M4 12A8 3 0 0 0 20 12",

  // sound and video
  play: "M6 3.5L20 12L6 20.5Z",
  pause: "M7.5 4V20M16.5 4V20",
  stop: "M5 5H19V19H5Z",
  next: "M5 4L15 12L5 20ZM19 4V20",
  previous: "M19 4L9 12L19 20ZM5 4V20",
  sound: "M4 9V15H8L13 20V4L8 9ZM17 9A4 4 0 0 1 17 15",
  mute: "M4 9V15H8L13 20V4L8 9ZM17 9.5L22 14.5M22 9.5L17 14.5",
  microphone: "M9 6A3 3 0 0 1 15 6V11A3 3 0 0 1 9 11ZM5 11A7 7 0 0 0 19 11M12 18V22",
  video: "M2 6H15V18H2ZM15 11L22 7V17L15 13",

  // text and figures
  chart: "M4 20.5H20M6 16V11M12 16V4M18 16V8",
  pie: "M11 4A8.5 8.5 0 1 0 20 13H11ZM15 3A7 7 0 0 1 21 9H15Z",
  text: "M4 7V4H20V7M12 4V20M9 20H15",
  bold: "M7 4H13A4 4 0 0 1 13 12H7ZM7 12H14A4 4 0 0 1 14 20H7Z",
  italic: "M10 4H18M6 20H14M14 4L10 20",
  underline: "M7 3V11A5 5 0 0 0 17 11V3M5 21H19",
  "align-left": "M4 5H20M4 10H13M4 15H20M4 20H13",
  "align-center": "M4 5H20M7.5 10H16.5M4 15H20M7.5 20H16.5",
  "align-right": "M4 5H20M11 10H20M4 15H20M11 20H20",
} as const;

export type IconName = keyof typeof iconPaths;

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  /** Which icon to draw. */
  name: IconName;
  /** Drawn size in pixels; icons are square. Defaults to 24. */
  size?: number;
  /** Line width in pixels on the screen, the same at every size. Defaults to 2.4. */
  strokeWidth?: number;
}

export function Icon({ name, size = 24, strokeWidth = 2.4, className, ...rest }: IconProps) {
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
        strokeWidth={(strokeWidth * 24) / size}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
