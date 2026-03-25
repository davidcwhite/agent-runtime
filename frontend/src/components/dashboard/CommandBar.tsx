import { useState, useRef, useCallback } from "react";

interface CommandBarProps {
  onSubmit: (prompt: string) => void;
  disabled?: boolean;
}

export function CommandBar({ onSubmit, disabled }: CommandBarProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSubmit(trimmed);
    setValue("");
  }, [value, disabled, onSubmit]);

  return (
    <div className="relative">
      <div className="flex items-center bg-surface-container-lowest border border-outline-variant/20 rounded-xl shadow-sm focus-within:border-primary/40 focus-within:shadow-md transition-all">
        <span className="material-symbols-outlined text-on-surface-variant ml-4 mr-2" style={{ fontSize: 22 }}>
          bolt
        </span>
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder="Describe a task for the agent..."
          disabled={disabled}
          className="flex-1 py-3.5 bg-transparent text-on-surface placeholder:text-on-surface-variant/50 font-body text-sm outline-none"
        />
        <button
          onClick={handleSubmit}
          disabled={!value.trim() || disabled}
          className="mr-2 px-4 py-1.5 rounded-lg bg-primary text-on-primary font-label font-medium text-sm disabled:opacity-30 hover:bg-primary-dim transition-colors"
        >
          Run
        </button>
      </div>
      <p className="text-xs text-on-surface-variant/50 mt-1.5 ml-1 font-label">
        Press Enter to dispatch. Tasks run in the background -- you can kick off multiple in parallel.
      </p>
    </div>
  );
}
