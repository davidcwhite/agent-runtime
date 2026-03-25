import type { Task } from "../../types";

interface MetricsBarProps {
  tasks: Task[];
}

interface Metric {
  label: string;
  value: number;
  icon: string;
  color: string;
}

export function MetricsBar({ tasks }: MetricsBarProps) {
  const metrics: Metric[] = [
    {
      label: "Total",
      value: tasks.length,
      icon: "list_alt",
      color: "text-on-surface",
    },
    {
      label: "Running",
      value: tasks.filter((t) => t.status === "running").length,
      icon: "play_circle",
      color: "text-tertiary",
    },
    {
      label: "Completed",
      value: tasks.filter((t) => t.status === "complete").length,
      icon: "check_circle",
      color: "text-secondary",
    },
    {
      label: "Errors",
      value: tasks.filter((t) => t.status === "error").length,
      icon: "error",
      color: "text-error",
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-3">
      {metrics.map((m) => (
        <div
          key={m.label}
          className="bg-surface-container-lowest border border-outline-variant/15 rounded-xl px-4 py-3 flex items-center gap-3"
        >
          <span className={`material-symbols-outlined ${m.color}`} style={{ fontSize: 22 }}>
            {m.icon}
          </span>
          <div>
            <p className="text-2xl font-headline font-bold text-on-surface leading-none">
              {m.value}
            </p>
            <p className="text-xs font-label text-on-surface-variant mt-0.5">
              {m.label}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
