import { redirect } from 'next/navigation';

export default function AnalyticsRedirect(): never {
  redirect('/content/analytics');
}
