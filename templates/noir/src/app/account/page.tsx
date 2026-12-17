import type { Metadata } from "next";
import { AccountOverview } from "@/components/account/account-overview";
import { SiteShell } from "@/components/layout/site-shell";

export const metadata: Metadata = {
  title: "My Account",
  description: "View your orders, wishlist, and manage your Noir account details.",
};

export default function AccountPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <AccountOverview />
        </div>
      </section>
    </SiteShell>
  );
}
