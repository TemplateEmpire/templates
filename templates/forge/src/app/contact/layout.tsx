import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/contact/" },
  title: "Contact",
  description: "Get in touch with the Forge team. Whether you need help with our APIs, want to discuss enterprise pricing, or have a technical question, we're here.",
};

export default function ContactLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
