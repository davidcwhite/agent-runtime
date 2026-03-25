import type { Task } from "../../types";
import { StatusBadge } from "./StatusBadge";

interface TaskTableProps {
  tasks: Task[];
  onSelect: (task: Task) => void;
  onRemove: (id: string) => void;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function TaskTable({ tasks, onSelect, onRemove }: TaskTableProps) {
  if (tasks.length === 0) {
    return (
      <div className="text-center py-16">
        <span className="material-symbols-outlined text-on-surface-variant/30" style={{ fontSize: 48 }}>
          assignment
        </span>
        <p className="mt-3 text-on-surface-variant/60 font-body text-sm">
          No tasks yet. Type a prompt above to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="border border-outline-variant/15 rounded-xl overflow-hidden bg-surface-container-lowest">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-outline-variant/10 bg-surface-container-low">
            <th className="text-left px-4 py-2.5 font-label font-medium text-on-surface-variant text-xs uppercase tracking-wider">
              Task
            </th>
            <th className="text-left px-4 py-2.5 font-label font-medium text-on-surface-variant text-xs uppercase tracking-wider w-28">
              Status
            </th>
            <th className="text-left px-4 py-2.5 font-label font-medium text-on-surface-variant text-xs uppercase tracking-wider w-28">
              Updated
            </th>
            <th className="w-12" />
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr
              key={task.id}
              onClick={() => onSelect(task)}
              className="border-b border-outline-variant/5 hover:bg-surface-container-low cursor-pointer transition-colors group"
            >
              <td className="px-4 py-3">
                <p className="font-body text-on-surface truncate max-w-xl">
                  {task.title}
                </p>
                {task.response && (
                  <p className="text-xs text-on-surface-variant/60 truncate max-w-xl mt-0.5">
                    {task.response.slice(0, 120)}
                  </p>
                )}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={task.status} />
              </td>
              <td className="px-4 py-3 text-xs text-on-surface-variant font-label">
                {timeAgo(task.updatedAt)}
              </td>
              <td className="px-2 py-3">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(task.id);
                  }}
                  className="opacity-0 group-hover:opacity-60 hover:!opacity-100 transition-opacity"
                  title="Remove task"
                >
                  <span className="material-symbols-outlined text-on-surface-variant" style={{ fontSize: 18 }}>
                    close
                  </span>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
