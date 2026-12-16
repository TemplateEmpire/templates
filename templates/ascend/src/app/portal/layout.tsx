import type { Metadata } from "next";
import Link from "next/link";
import { GraduationCap, BookOpen, TrendingUp, ClipboardList, Award, User } from "lucide-react";

export const metadata: Metadata = {
  title: {
    template: "%s · Ascend Student Portal",
    default: "Student Portal · Ascend",
  },
};

const portalNav = [
  { href: "/portal/", label: "My Courses", icon: BookOpen },
  { href: "/portal/progress/", label: "Progress", icon: TrendingUp },
  { href: "/portal/assignments/", label: "Assignments", icon: ClipboardList },
  { href: "/portal/certificates/", label: "Certificates", icon: Award },
  { href: "/portal/profile/", label: "Profile", icon: User },
];

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-(--bg-base)">
      {/* Top bar */}
      <header className="border-b border-(--border-default) bg-(--bg-surface)">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-between py-3">
          <Link href="/portal/" className="flex items-center gap-2 font-bold text-lg text-(--text-primary)">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-(--brand-indigo) text-white">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden />
            </span>
            Ascend
          </Link>
          <nav className="hidden md:flex items-center gap-1" aria-label="Student portal navigation">
            {portalNav.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated) transition-colors"
              >
                <Icon className="h-4 w-4" aria-hidden />
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-(--brand-indigo) text-white text-xs font-bold">AP</div>
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
