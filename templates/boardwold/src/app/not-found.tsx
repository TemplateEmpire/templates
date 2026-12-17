import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="flex flex-col items-center justify-center min-h-screen text-center px-4">
      <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
      <h2 className="text-xl font-semibold mb-2">This page doesn&apos;t exist</h2>
      <p className="text-muted-foreground text-sm max-w-md mb-8">
        The resource you requested could not be found. It may have been removed or the URL may be incorrect.
      </p>
      <Button asChild>
        <Link href="/dashboard">Go to Dashboard</Link>
      </Button>
    </main>
  );
}
