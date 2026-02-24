import React from "react";

type IconName =
  | "id-card"
  | "scan"
  | "stethoscope"
  | "pill"
  | "settings"
  | "users"
  | "list"
  | "chart"
  | "calendar"
  | "clock"
  | "filter"
  | "qr"
  | "printer"
  | "camera"
  | "building"
  | "desk"
  | "room"
  | "pharmacy"
  | "user-check"
  | "clipboard"
  | "search";

const icons: Record<IconName, React.ReactElement> = {
  "id-card": (
    <path
      d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5zM8 9.5h4M8 13.5h6m4-4.2a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 0 1 4.6 0z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  scan: (
    <path
      d="M7 4h-2a1 1 0 0 0-1 1v2m14-3h2a1 1 0 0 1 1 1v2M7 20h-2a1 1 0 0 1-1-1v-2m16 3h2a1 1 0 0 0 1-1v-2M5 12h14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  stethoscope: (
    <path
      d="M6 3v4a4 4 0 0 0 8 0V3M7 3h6M12 14a4 4 0 0 0 8 0v-1a3 3 0 1 0-6 0v1a2 2 0 1 1-4 0v-3"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  pill: (
    <path
      d="M7 17a4 4 0 0 1 0-5.7l4.3-4.3a4 4 0 0 1 5.7 5.7l-4.3 4.3A4 4 0 0 1 7 17zm2.5-2.5 6-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  settings: (
    <path
      d="M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zm8.5 3.5-1.7.3a6.9 6.9 0 0 1-.7 1.7l1 1.4-1.8 1.8-1.4-1a6.9 6.9 0 0 1-1.7.7l-.3 1.7h-2.6l-.3-1.7a6.9 6.9 0 0 1-1.7-.7l-1.4 1-1.8-1.8 1-1.4a6.9 6.9 0 0 1-.7-1.7L3.5 12l.3-2.6 1.7-.3a6.9 6.9 0 0 1 .7-1.7l-1-1.4L7 4.2l1.4 1a6.9 6.9 0 0 1 1.7-.7L10.4 3h2.6l.3 1.7a6.9 6.9 0 0 1 1.7.7l1.4-1L19 6l-1 1.4a6.9 6.9 0 0 1 .7 1.7l1.7.3.1 2.6z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  users: (
    <path
      d="M7.5 14.5a4 4 0 0 1 9 0v1.5H7.5zm5-9a2.75 2.75 0 1 1 0 5.5 2.75 2.75 0 0 1 0-5.5zM5 16v-1a3.5 3.5 0 0 1 3-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  list: (
    <path
      d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  chart: (
    <path
      d="M4 19h16M7 16V9m5 7V6m5 10v-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  calendar: (
    <path
      d="M6 4v3m12-3v3M4 9h16M6 13h4m-4 4h6m5-4h1m-1 4h1M5 5h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  clock: (
    <path
      d="M12 6v6l4 2m6-2a10 10 0 1 1-20 0 10 10 0 0 1 20 0z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  filter: (
    <path
      d="M4 6h16l-6 7v5l-4-2v-3z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  qr: (
    <path
      d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zm0 4h6v2h-6zm4-2h2v2h-2z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  printer: (
    <path
      d="M7 7V4h10v3M6 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-1M7 13h10v7H7z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  camera: (
    <path
      d="M4 8h4l2-2h4l2 2h4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM12 10a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  building: (
    <path
      d="M4 20h16M6 20V6l6-3 6 3v14M9 10h2m2 0h2M9 14h2m2 0h2"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  desk: (
    <path
      d="M3 10h18M6 10V6h12v4M6 10v8M18 10v8M8 18h8"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  room: (
    <path
      d="M4 20V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14M8 20v-6h8v6M9 10h2"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  pharmacy: (
    <path
      d="M4 20h16M6 20V7h12v13M9 10h6M9 14h6M12 7V4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  "user-check": (
    <path
      d="M8 14a4 4 0 1 1 8 0v2H8zm4-10a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm7 6 2 2 3-3"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  clipboard: (
    <path
      d="M9 4h6a2 2 0 0 1 2 2v2H7V6a2 2 0 0 1 2-2zm-2 4h10v12H7zM9 12h6M9 16h4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  search: (
    <path
      d="M15.5 15.5 20 20M10 17a7 7 0 1 1 0-14 7 7 0 0 1 0 14z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
};

export default function Icon({
  name,
  className,
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className || "h-4 w-4"}
    >
      {icons[name]}
    </svg>
  );
}
