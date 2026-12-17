import Link from "next/link";
import { GraduationCap, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-(--bg-base) flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-6">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-(--brand-indigo-muted)">
            <GraduationCap className="h-8 w-8 text-(--brand-accent-text)" aria-hidden />
          </span>
        </div>

        <h1 className="text-6xl font-extrabold text-(--brand-accent-text) mb-3">404</h1>
        <h2 className="text-xl font-bold text-(--text-primary) mb-3">
          This course doesn&apos;t exist yet
        </h2>
        <p className="text-sm text-(--text-secondary) mb-8 leading-relaxed">
          The page you&apos;re looking for may have moved, been renamed, or never existed.
          Head back to the dashboard to continue your learning journey.
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/dashboard/">
              Go to dashboard
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/">
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" aria-hidden />
              Back to home
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
