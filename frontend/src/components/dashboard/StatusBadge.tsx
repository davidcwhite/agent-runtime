import type { TaskStatus } from "../../types";

const config: Record<TaskStatus, { icon: string; label: string; classes: string }> = {
  running: {
    icon: "sync",
    label: "Running",
    classes: "bg-tertiary-container text-on-tertiary-container",
  },
  complete: {
    icon: "check_circle",
    label: "Complete",
    classes: "bg-secondary-container text-on-secondary-container",
  },
  error: {
    icon: "error",
    label: "Error",
    classes: "bg-error-container text-on-error-container",
  },
  idle: {
    icon: "hourglass_empty",
    label: "Idle",
    classes: "bg-surface-container-high text-on-surface-variant",
  },
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  const c = config[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-label font-medium ${c.classes}`}>
      <span
        className={`material-symbols-outlined ${status === "running" ? "animate-spin" : ""}`}
        style={{ fontSize: 14 }}
      >
        {c.icon}
      </span>
      {c.label}
    </span>
  );
}
