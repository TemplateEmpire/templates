import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create Workspace",
  description: "Start your free Orbit workspace. No credit card required.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
