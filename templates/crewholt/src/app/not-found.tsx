import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main-content" className="min-h-screen flex flex-col items-center justify-center px-4 text-center bg-(--bg-base)">
      <p
        className="font-bold text-(--brand-rose) mb-3"
        style={{ fontSize: "var(--step-5)" }}
        aria-hidden="true"
      >
        404
      </p>
      <h1
        className="font-bold text-(--text-primary) mb-3"
        style={{ fontSize: "var(--step-3)" }}
      >
        Page not found
      </h1>
      <p className="text-(--text-secondary) text-sm max-w-xs mb-8">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="flex gap-3">
        <Button variant="default" asChild>
          <Link href="/">Back to home</Link>
        </Button>
        <Button variant="secondary" asChild>
          <Link href="/dashboard/">Go to dashboard</Link>
        </Button>
      </div>
    </main>
  );
}
