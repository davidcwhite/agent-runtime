interface TopNavProps {
  runningCount: number;
  totalCount: number;
}

export function TopNav({ runningCount, totalCount }: TopNavProps) {
  return (
    <header className="h-14 border-b border-outline-variant/20 bg-surface-container-lowest flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-3">
        <span className="material-symbols-outlined text-primary" style={{ fontSize: 24 }}>
          hub
        </span>
        <h1 className="font-headline font-semibold text-lg tracking-tight text-on-surface">
          Agent Runtime
        </h1>
      </div>
      <div className="flex items-center gap-5">
        {runningCount > 0 && (
          <div className="flex items-center gap-1.5 text-sm text-tertiary">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tertiary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-tertiary" />
            </span>
            <span className="font-label font-medium">
              {runningCount} running
            </span>
          </div>
        )}
        <span className="text-sm text-on-surface-variant font-label">
          {totalCount} task{totalCount !== 1 ? "s" : ""}
        </span>
      </div>
    </header>
  );
}
