import { CheckCircle, AlertTriangle, XCircle, Wrench } from "lucide-react";
import { statusServices, statusIncidents } from "@/lib/mock-data-extended";

const STATUS_CONFIG = {
  operational: { Icon: CheckCircle, color: "text-(--status-running)", label: "Operational" },
  degraded: { Icon: AlertTriangle, color: "text-(--status-warning)", label: "Degraded" },
  outage: { Icon: XCircle, color: "text-(--status-error)", label: "Outage" },
  maintenance: { Icon: Wrench, color: "text-(--status-paused)", label: "Maintenance" },
} as const;

const INCIDENT_STATUS_COLOR = {
  resolved: "text-(--status-running)",
  investigating: "text-(--status-warning)",
  monitoring: "text-(--brand-violet)",
} as const;

export function StatusContent() {
  const allOperational = statusServices.every((s) => s.status === "operational");

  return (
    <div className="py-[clamp(5rem,8vh,7rem)] max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-10 animate-fade-up">
        <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-3">
          System Status
        </p>
        <h1 className="text-[clamp(2rem,4vw,3rem)] font-bold tracking-tight text-(--text-primary)">
          Platform Status
        </h1>
        <div className={`mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg border ${allOperational ? "border-(--status-running)/30 bg-(--status-running)/10" : "border-(--status-warning)/30 bg-(--status-warning)/10"}`}>
          {allOperational ? (
            <CheckCircle className="w-4 h-4 text-(--status-running)" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-(--status-warning)" aria-hidden="true" />
          )}
          <span className={`text-sm font-semibold ${allOperational ? "text-(--status-running)" : "text-(--status-warning)"}`}>
            {allOperational ? "All Systems Operational" : "Partial System Degradation"}
          </span>
        </div>
      </div>

      {/* Services */}
      <section className="mb-12">
        <h2 className="text-sm font-semibold text-(--text-primary) mb-4">Services</h2>
        <div className="flex flex-col gap-2">
          {statusServices.map(({ name, status, uptime30d }, i) => {
            const cfg = STATUS_CONFIG[status];
            return (
              <div
                key={name}
                className="panel px-4 py-3 flex items-center justify-between animate-fade-up"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <div className="flex items-center gap-3">
                  <cfg.Icon className={`w-4 h-4 ${cfg.color}`} aria-hidden="true" />
                  <span className="text-sm text-(--text-primary)">{name}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs font-mono text-(--text-tertiary)">{uptime30d} (30d)</span>
                  <span className={`text-xs font-semibold ${cfg.color}`}>{cfg.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Incidents */}
      <section>
        <h2 className="text-sm font-semibold text-(--text-primary) mb-4">Recent Incidents</h2>
        <div className="flex flex-col gap-4">
          {statusIncidents.map(({ id, title, status, date, description }, i) => (
            <div
              key={id}
              className="panel p-4 animate-fade-up"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-(--text-primary)">{title}</h3>
                <span className={`text-xs font-semibold capitalize ${INCIDENT_STATUS_COLOR[status]}`}>
                  {status}
                </span>
              </div>
              <p className="text-xs text-(--text-tertiary) mb-1">{date}</p>
              <p className="text-xs text-(--text-secondary) leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
