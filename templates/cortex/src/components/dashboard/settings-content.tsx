import { SITE_CONFIG } from "@/lib/site";

const MODELS = ["Cortex Pro", "Cortex Fast", "Cortex Reason", "Cortex Lite", "Cortex Reason+", "Cortex Flash"];

export function SettingsContent() {
  return (
    <div className="p-6 flex flex-col gap-8 max-w-2xl">
      <div className="animate-fade-up mb-2">
        <h1 className="text-2xl font-bold tracking-tight text-(--text-primary)">Settings</h1>
        <p className="text-sm text-(--text-secondary) mt-1.5">
          Configure your workspace, API keys, and agent defaults.
        </p>
      </div>

      {/* Workspace */}
      <section
        aria-labelledby="workspace-heading"
        className="animate-fade-up"
        style={{ animationDelay: "100ms" }}
      >
        <h2 id="workspace-heading" className="text-sm font-semibold text-(--text-primary) mb-3">
          Workspace
        </h2>
        <div className="panel p-5 flex flex-col gap-4">
          <div>
            <label htmlFor="workspace-name" className="block text-xs font-medium text-(--text-secondary) mb-1.5">
              Workspace name
            </label>
            <input
              id="workspace-name"
              type="text"
              defaultValue={`${SITE_CONFIG.name} Demo`}
              className="w-full px-3 py-2 rounded-lg bg-(--bg-elevated) border border-(--border-default) text-sm text-(--text-primary) focus:outline-none focus:border-(--brand-violet) focus:ring-1 focus:ring-(--brand-violet) transition-colors"
            />
          </div>
          <div>
            <label htmlFor="default-model" className="block text-xs font-medium text-(--text-secondary) mb-1.5">
              Default model
            </label>
            <select
              id="default-model"
              defaultValue="Cortex Pro"
              className="w-full px-3 py-2 rounded-lg bg-(--bg-elevated) border border-(--border-default) text-sm text-(--text-primary) focus:outline-none focus:border-(--brand-violet) transition-colors"
            >
              {MODELS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* API Keys */}
      <section
        aria-labelledby="api-keys-heading"
        className="animate-fade-up"
        style={{ animationDelay: "200ms" }}
      >
        <h2 id="api-keys-heading" className="text-sm font-semibold text-(--text-primary) mb-3">
          API Keys
        </h2>
        <div className="panel p-5 flex flex-col gap-4">
          {["Primary model API key", "Fallback model API key", "Search model API key"].map((label, i) => (
            <div key={label}>
              <label
                htmlFor={`api-key-${i}`}
                className="block text-xs font-medium text-(--text-secondary) mb-1.5"
              >
                {label}
              </label>
              <input
                id={`api-key-${i}`}
                type="password"
                placeholder="sk-••••••••••••••••••••"
                className="w-full px-3 py-2 rounded-lg bg-(--bg-elevated) border border-(--border-default) text-sm text-(--text-primary) placeholder:text-(--text-tertiary) font-mono focus:outline-none focus:border-(--brand-violet) focus:ring-1 focus:ring-(--brand-violet) transition-colors"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Notifications */}
      <section
        aria-labelledby="notifications-heading"
        className="animate-fade-up"
        style={{ animationDelay: "300ms" }}
      >
        <h2 id="notifications-heading" className="text-sm font-semibold text-(--text-primary) mb-3">
          Notifications
        </h2>
        <div className="panel p-5 flex flex-col gap-3">
          {[
            { id: "notify-errors", label: "Email on agent error" },
            { id: "notify-approvals", label: "Email on new approval request" },
            { id: "notify-threshold", label: "Alert when token budget exceeds 80%" },
          ].map(({ id, label }) => (
            <label key={id} htmlFor={id} className="flex items-center gap-3 cursor-pointer">
              <input
                id={id}
                type="checkbox"
                defaultChecked
                className="w-4 h-4 rounded border border-(--border-default) accent-(--brand-violet)"
              />
              <span className="text-sm text-(--text-secondary)">{label}</span>
            </label>
          ))}
        </div>
      </section>

      <div className="animate-fade-in" style={{ animationDelay: "400ms" }}>
        <button
          type="button"
          className="px-5 py-2 rounded-lg bg-(--brand-violet) text-(--bg-deep) text-sm font-semibold hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-violet) transition-opacity"
        >
          Save changes
        </button>
      </div>
    </div>
  );
}
