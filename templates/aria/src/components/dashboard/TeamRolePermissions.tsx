"use client";

import { Check, X } from "lucide-react";

import { ROLES, ROLE_META, PERMISSION_ROWS } from "./team-data";

export function TeamRolePermissions() {
  return (
    <div className="overflow-hidden rounded-xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)]">
      <div className="border-b border-(--glass-5) px-6 py-4">
        <h2 className="text-sm font-semibold text-(--text-primary)">Role Permissions</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px]">
          <thead>
            <tr className="border-b border-(--glass-5)">
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-(--text-tertiary)">Permission</th>
              {ROLES.map((r) => (
                <th key={r} scope="col" className={`px-4 py-3 text-center text-xs font-medium ${ROLE_META[r].color.split(" ")[1]}`}>{r}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-(--glass-5)">
            {PERMISSION_ROWS.map((row) => (
              <tr key={row.label} className="hover:bg-(--glass-2)">
                <th scope="row" className="px-6 py-3 text-left text-sm font-normal text-(--text-secondary)">{row.label}</th>
                {(["owner", "admin", "editor", "viewer"] as const).map((role) => (
                  <td key={role} className="px-4 py-3 text-center">
                    {row[role]
                      ? <Check className="mx-auto h-3.5 w-3.5 text-severity-success" />
                      : <X className="mx-auto h-3.5 w-3.5 text-(--text-tertiary)/50" />
                    }
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
