import { notFound } from 'next/navigation';
import { SITE_CONFIG } from '@/lib/site-config';
import { MagicLinkForm } from './magic-link-form';

export default function MagicLinkPage() {
  if (!SITE_CONFIG.auth.allowMagicLink) notFound();
  return <MagicLinkForm />;
}
