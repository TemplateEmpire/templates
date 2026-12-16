"use client";

import { Navbar } from "./navbar";
import { Footer } from "./footer";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main
        id="main-content"
        className="flex-1"
        style={{ viewTransitionName: "site-main" }}
      >
        {children}
      </main>
      <Footer />
    </>
  );
}
