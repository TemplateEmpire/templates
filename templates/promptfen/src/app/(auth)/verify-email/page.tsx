import { notFound } from 'next/navigation';
import { SITE_CONFIG } from '@/lib/site-config';
import { VerifyEmailForm } from './verify-email-form';

export default function VerifyEmailPage() {
  if (!SITE_CONFIG.auth.allowEmailVerification) notFound();
  return <VerifyEmailForm />;
}
