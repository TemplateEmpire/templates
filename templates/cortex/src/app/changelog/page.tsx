import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { ChangelogContent } from "@/components/sections/changelog-content";

export const metadata: Metadata = {
  title: "Changelog",
  description:
    "Product updates, new features, and improvements to the Cortex platform.",
};

export default function ChangelogPage() {
  return (
    <SiteShell>
      <ChangelogContent />
    </SiteShell>
  );
}
