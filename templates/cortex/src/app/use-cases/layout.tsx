import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/use-cases/" }, title: "Use Cases", description: "How teams use Cortex to automate workflows, build customer agents, and accelerate research." };
export default function UseCasesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
