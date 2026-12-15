/* DEMO_CONTENT
 * Step 2 of registration — role selector with per-role profile fields:
 * Player, Team Manager or Tournament Organiser.
 */
"use client";

import { useCallback, useState } from "react";
import { Gamepad2, Users, Trophy, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";

type Role = "player" | "team-manager" | "organiser";

const ROLES: { id: Role; icon: typeof Gamepad2; label: string; blurb: string }[] = [
  {
    id: "player",
    icon: Gamepad2,
    label: "Player",
    blurb: "Compete in tournaments, climb tiers, and join teams. Track your stats and match history.",
  },
  {
    id: "team-manager",
    icon: Users,
    label: "Team Manager",
    blurb: "Run a roster, manage substitutes, and enter your team into tournaments. ELO + win/loss tracked automatically.",
  },
  {
    id: "organiser",
    icon: Trophy,
    label: "Tournament Organiser",
    blurb: "Run brackets, leagues, and circuits. Stream embeds, caster overlays, and dispute audit logs included.",
  },
];

interface RegisterRoleStepProps {
  loading: boolean;
  onLaunch: (e: React.FormEvent) => void;
  onBack: () => void;
}

export function RegisterRoleStep({ loading, onLaunch, onBack }: RegisterRoleStepProps) {
  const [role, setRole] = useState<Role>("player");
  const [gamertag, setGamertag] = useState("");
  const [teamName, setTeamName] = useState("");
  const [orgName, setOrgName] = useState("");

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      // Field validation deferred to developer's auth provider; this is a UI shell.
      onLaunch(e);
    },
    [onLaunch],
  );

  return (
    <div>
      <h3 className="mb-1 font-display text-lg font-semibold text-(--text-primary)">How will you use Rift?</h3>
      <p className="mb-6 text-sm text-(--text-tertiary)">Pick the role that fits. You can switch or add more later.</p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Role radio group */}
        <fieldset>
          <legend className="sr-only">Role</legend>
          <div className="flex flex-col gap-2.5">
            {ROLES.map(({ id, icon: Icon, label, blurb }) => {
              const selected = role === id;
              return (
                <label
                  key={id}
                  className={`relative flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                    selected
                      ? "border-(--brand-accent)/50 bg-(--brand-accent)/8"
                      : "border-white/10 bg-(--bg-elevated) hover:border-white/20"
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={id}
                    checked={selected}
                    onChange={() => setRole(id)}
                    className="sr-only"
                  />
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                      selected
                        ? "border-(--brand-accent)/40 bg-(--brand-accent)/15 text-(--brand-accent)"
                        : "border-white/10 bg-(--bg-deep) text-(--text-tertiary)"
                    }`}
                    aria-hidden="true"
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-semibold uppercase tracking-wider text-(--text-primary)">
                        {label}
                      </span>
                      {selected && (
                        <span
                          className="font-display text-[9px] font-semibold uppercase tracking-[0.18em]"
                          style={{ color: "var(--brand-accent)" }}
                        >
                          Selected
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-(--text-secondary)">{blurb}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Per-role profile fields */}
        {role === "player" && (
          <div>
            <label htmlFor="reg-gamertag" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">
              Gamertag
            </label>
            <input
              id="reg-gamertag"
              type="text"
              required
              value={gamertag}
              onChange={(e) => setGamertag(e.target.value)}
              placeholder="Cypher"
              className="w-full rounded-xl border border-white/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary)"
            />
            <p className="mt-1 text-xs text-(--text-tertiary)">
              Visible on the leaderboard. 3-20 characters. Can change later.
            </p>
          </div>
        )}

        {role === "team-manager" && (
          <div>
            <label htmlFor="reg-team" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">
              Team name
            </label>
            <input
              id="reg-team"
              type="text"
              required
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="Apex Riders"
              className="w-full rounded-xl border border-white/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary)"
            />
            <p className="mt-1 text-xs text-(--text-tertiary)">
              Your team&apos;s public name. You can add roster + logo after sign-up.
            </p>
          </div>
        )}

        {role === "organiser" && (
          <div>
            <label htmlFor="reg-org" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">
              Organisation name
            </label>
            <input
              id="reg-org"
              type="text"
              required
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="Spring Cup Open"
              className="w-full rounded-xl border border-white/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary)"
            />
            <p className="mt-1 text-xs text-(--text-tertiary)">
              The org or league running tournaments. Custom branding ships on Organiser tier.
            </p>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-(--text-secondary) transition-colors hover:border-white/20"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-(--brand-accent) py-2.5 text-sm font-medium text-(--bg-deep) transition-colors hover:bg-(--brand-accent-hover) disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Setting up...
              </>
            ) : (
              <>
                Launch <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
