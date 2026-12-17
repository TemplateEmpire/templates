import { notFound } from 'next/navigation';
import { SITE_CONFIG } from '@/lib/site-config';
import { RegisterForm } from './register-form';

export default function RegisterPage() {
  if (!SITE_CONFIG.auth.allowSelfRegistration) notFound();
  return <RegisterForm />;
}
