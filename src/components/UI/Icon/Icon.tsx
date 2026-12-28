import type { SVGProps } from "react";

export type IconName =
  | "book"
  | "layers"
  | "clock"
  | "warning"
  | "chevron-right"
  | "chevron-down"
  | "arrow-right"
  | "arrow-up-right"
  | "document"
  | "upload"
  | "download"
  | "history"
  | "user"
  | "check"
  | "calendar"
  | "list"
  | "flag"
  | "x"
  | "plus"
  | "search";

const paths: Record<IconName, React.ReactNode> = {
  book: (
    <>
      <path d="M12 6c-1.5-1.6-3.6-2.4-6-2.4-1.2 0-2.3.2-3.3.6v13.2c1-.4 2.1-.6 3.3-.6 2.4 0 4.5.8 6 2.4 1.5-1.6 3.6-2.4 6-2.4 1.2 0 2.3.2 3.3.6V4.2c-1-.4-2.1-.6-3.3-.6-2.4 0-4.5.8-6 2.4Z" />
      <path d="M12 6v13.2" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" />
      <path d="m3 12.5 9 4.5 9-4.5" />
      <path d="m3 17 9 4.5 9-4.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  warning: (
    <>
      <path d="M12 4 2.8 19.5h18.4L12 4Z" />
      <path d="M12 10v4" />
      <path d="M12 16.8v.2" />
    </>
  ),
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  "chevron-down": <path d="m5 9 7 7 7-7" />,
  "arrow-right": (
    <>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  "arrow-up-right": (
    <>
      <path d="M7 17 17 7" />
      <path d="M9 7h8v8" />
    </>
  ),
  document: (
    <>
      <path d="M6.5 3.5h7l4 4v13h-11Z" />
      <path d="M13.5 3.5v4h4" />
      <path d="M9.5 12h5" />
      <path d="M9.5 15.5h5" />
    </>
  ),
  upload: (
    <>
      <path d="M12 15V4" />
      <path d="m6.5 9.5 5.5-5.5 5.5 5.5" />
      <path d="M4.5 19.5h15" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v11" />
      <path d="m6.5 10 5.5 5.5 5.5-5.5" />
      <path d="M4.5 19.5h15" />
    </>
  ),
  history: (
    <>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5" />
      <path d="M3.5 3.5v5h5" />
      <path d="M12 8v4l2.5 1.5" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 19.5c1.2-3 3.8-4.5 7-4.5s5.8 1.5 7 4.5" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 9.5h17" />
      <path d="M8 3v4" />
      <path d="M16 3v4" />
    </>
  ),
  list: (
    <>
      <path d="M8 6h12" />
      <path d="M8 12h12" />
      <path d="M8 18h12" />
      <path d="M4 6h.2" />
      <path d="M4 12h.2" />
      <path d="M4 18h.2" />
    </>
  ),
  flag: (
    <>
      <path d="M6 21V4" />
      <path d="M6 4c4-1.5 8 1.5 12 0v9c-4 1.5-8-1.5-12 0" />
    </>
  ),
  x: (
    <>
      <path d="m6 6 12 12" />
      <path d="M18 6 6 18" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
};

export interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
}

export const Icon = ({ name, size = 24, ...rest }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...rest}
  >
    {paths[name]}
  </svg>
);
