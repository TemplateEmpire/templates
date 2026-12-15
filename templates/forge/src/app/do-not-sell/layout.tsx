import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/do-not-sell/" },
  title: "Do Not Sell or Share My Personal Information",
  description: "Exercise your California CCPA/CPRA rights. Submit a Do Not Sell or Share My Personal Information request to opt out of the sale or sharing of your personal data.",
};

export default function DoNotSellLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
