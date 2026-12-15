import {
  Home, Calendar, MessageSquare, FlaskConical,
  Pill, Settings, ClipboardList, Watch, Video, Activity,
} from "lucide-react";

export const PRIMARY_NAV = [
  { label: "Home", href: "/portal/", icon: Home },
  { label: "Appointments", href: "/portal/appointments/", icon: Calendar },
  { label: "Messages", href: "/portal/messages/", icon: MessageSquare },
  { label: "Results", href: "/portal/results/", icon: FlaskConical },
] as const;

export const SECONDARY_NAV = [
  { label: "Medications", href: "/portal/medications/", icon: Pill },
  { label: "Forms", href: "/portal/intake-forms/", icon: ClipboardList },
  { label: "Health Timeline", href: "/portal/health-timeline/", icon: Activity },
  { label: "Telehealth", href: "/portal/telehealth/", icon: Video },
  { label: "Devices", href: "/portal/connected-devices/", icon: Watch },
  { label: "Settings", href: "/portal/settings/", icon: Settings },
] as const;

export function isActive(pathname: string, href: string): boolean {
  const norm = pathname.replace(/\/+$/, "") || "/";
  const normHref = href.replace(/\/+$/, "") || "/";
  if (normHref === "/portal") return norm === "/portal";
  return norm.startsWith(normHref);
}

export function isSecondaryActive(pathname: string): boolean {
  return SECONDARY_NAV.some((item) => isActive(pathname, item.href));
}
