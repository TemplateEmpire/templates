import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * FormConsent — per-form consent micro-copy.
 *
 * Render directly below any form submit button wherever you collect
 * personal data (contact forms, newsletter signups, waitlist, checkout,
 * account creation). This satisfies:
 *
 *   UK GDPR / EU GDPR Art. 13 — at-the-point-of-collection notice.
 *     Individuals must be informed of the processing purpose, lawful
 *     basis, and data controller before submitting personal data.
 *   CCPA / CPRA (California) — notice at collection requirement.
 *   Canada PIPEDA / Quebec Law 25 — meaningful consent at collection.
 *   Australia APPs 5 & 7 — notification of collection and purpose.
 *
 * Developer guidance:
 *   The default copy covers the most common lawful basis (contract /
 *   legitimate interest to respond to an enquiry). If your form is
 *   using consent as the lawful basis, replace "to respond to your
 *   enquiry" with the specific processing purpose and add an explicit
 *   opt-in checkbox — this component is copy only, not a checkbox.
 *
 *   Customise the `purpose` prop to match the actual processing purpose
 *   for each form (e.g. "to send you product updates" for a newsletter
 *   form, "to process your order" for a checkout form).
 */

interface FormConsentProps {
  /**
   * Human-readable processing purpose shown inline.
   * Keep it specific — "to respond to your enquiry", "to send you
   * product updates", "to process your order".
   */
  purpose?: string;
  className?: string;
}

export function FormConsent({
  purpose = "to respond to your enquiry",
  className,
}: FormConsentProps) {
  return (
    <p className={cn("text-xs leading-relaxed text-(--text-tertiary)", className)}>
      By submitting this form you agree to our{" "}
      <Link
        href="/privacy/"
        className="underline underline-offset-2 transition-colors hover:text-(--text-secondary)"
      >
        Privacy Policy
      </Link>{" "}
      and consent to us processing your data {purpose}.
    </p>
  );
}
