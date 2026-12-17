import { notFound } from 'next/navigation';
import { SITE_CONFIG } from '@/lib/site-config';
import { MagicLinkVerifyForm } from './verify-form';

export default function MagicLinkVerifyPage() {
  if (!SITE_CONFIG.auth.allowMagicLink) notFound();
  return <MagicLinkVerifyForm />;
}
