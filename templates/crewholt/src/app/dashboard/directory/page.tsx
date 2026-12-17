import type { Metadata } from "next";
import { Search } from "lucide-react";
import { EmployeeCard } from "@/components/dashboard/employee-card";
import { employees } from "@/lib/mock-data";

export const metadata: Metadata = { title: "People Directory" };

export default function DirectoryPage() {
  return (
    <div className="p-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1
            className="font-bold text-(--text-primary)"
            style={{ fontSize: "var(--step-3)" }}
          >
            People Directory
          </h1>
          <p className="mt-1 text-sm text-(--text-secondary)">
            {employees.length} employees · 8 departments
          </p>
        </div>

        {/* Search (visual demo — not functional) */}
        <div className="relative max-w-xs w-full">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--text-tertiary)"
            aria-hidden="true"
          />
          <input
            type="search"
            placeholder="Search people…"
            aria-label="Search employees"
            className="h-10 w-full rounded-lg border border-(--border-strong) bg-(--bg-surface) pl-9 pr-3 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none focus:ring-2 focus:ring-(--brand-rose) focus:border-transparent"
          />
        </div>
      </div>

      {/* Grid */}
      <div
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
        role="list"
        aria-label="Employee directory"
      >
        {employees.map((emp) => (
          <div key={emp.id} role="listitem">
            <EmployeeCard employee={emp} />
          </div>
        ))}
      </div>
    </div>
  );
}
