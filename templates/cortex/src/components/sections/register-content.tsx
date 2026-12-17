import Link from "next/link";
import { AuthFormWrapper, AuthField, AuthSubmit } from "./auth-form-wrapper";
import { FormConsent } from "@/components/ui/form-consent";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export function RegisterContent() {
  return (
    <AuthFormWrapper
      title="Create your account"
      subtitle="Free forever. No credit card required."
      footer={
        <p className="mt-4 text-center text-sm text-(--text-secondary)">
          Already have an account?{" "}
          <Link href="/login/" className="text-(--brand-violet) underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--brand-violet) rounded">
            Sign in
          </Link>
        </p>
      }
    >
      <form className="flex flex-col gap-4" noValidate>
        <AuthField
          id="name"
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Jane Smith"
          index={0}
        />
        <AuthField
          id="email"
          label="Work email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          index={1}
        />
        <AuthField
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="Min. 8 characters"
          index={2}
        />
        <AuthSubmit label="Create free account" fieldCount={3} />
        <FormConsent
          purpose="to create your Cortex account"
          className="text-center"
        />
        <p
          className="text-center text-xs text-(--text-tertiary) animate-fade-in"
          style={{ animationDelay: `${150 + 4 * 100}ms` }}
        >
          By creating an account you agree to our{" "}
          <Link href="/terms/" className="text-(--brand-violet) underline">Terms</Link>{" "}
          and{" "}
          <Link href="/privacy/" className="text-(--brand-violet) underline">Privacy Policy</Link>.
        </p>
        {IS_DEMO && (
          <Link
            href="/dashboard/"
            className="mt-3 block text-center text-xs text-(--text-tertiary) underline hover:text-(--brand-violet)"
          >
            Try the demo, no account needed
          </Link>
        )}
      </form>
    </AuthFormWrapper>
  );
}
