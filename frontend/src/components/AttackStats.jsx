import { useMemo } from "react";

export default function AttackStats({ attacks }) {
  const stats = useMemo(() => {
    const now = Date.now();
    const lastMinute = now - 60 * 1000;

    let attacksLastMinute = 0;
    const typeCounts = {};
    const severityCounts = { Low: 0, Medium: 0, High: 0 };

    for (const atk of attacks) {
      const t = new Date(atk.timestamp).getTime();
      if (t >= lastMinute) attacksLastMinute++;

      typeCounts[atk.type] = (typeCounts[atk.type] || 0) + 1;
      if (severityCounts[atk.severity] !== undefined) {
        severityCounts[atk.severity]++;
      }
    }

    const topTypes = Object.entries(typeCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);

    return {
      total: attacks.length,
      attacksLastMinute,
      typeCounts,
      topTypes,
      severityCounts
    };
  }, [attacks]);

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Live Attack Stats</h2>
        <p className="text-xs text-gray-400">
          Simulated data streaming from Node.js backend via WebSockets.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <StatCard
          label="Total Captured"
          value={stats.total}
          badge="Attacks"
        />
        <StatCard
          label="Last 60 Seconds"
          value={stats.attacksLastMinute}
          badge="Attacks / min"
        />
        <StatCard
          label="High Severity"
          value={stats.severityCounts.High}
          badge="High"
        />
        <StatCard
          label="Medium / Low"
          value={`${stats.severityCounts.Medium}/${stats.severityCounts.Low}`}
          badge="Med / Low"
        />
      </div>

      <div className="mt-2">
        <h3 className="text-sm font-medium mb-2 text-gray-200">
          Top Attack Types
        </h3>
        <div className="space-y-2">
          {stats.topTypes.length === 0 && (
            <p className="text-xs text-gray-500">Waiting for data…</p>
          )}
          {stats.topTypes.map(([type, count]) => (
            <div
              key={type}
              className="flex items-center justify-between text-xs"
            >
              <span className="text-gray-300">{type}</span>
              <span className="text-gray-400">{count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-auto pt-3 border-t border-zinc-800 text-[11px] text-gray-500">
        <p>
          This is a simulated threat intel feed for{" "}
          <span className="text-gray-300">portfolio / demo</span> purposes.
        </p>
      </div>
    </div>
  );
}

function StatCard({ label, value, badge }) {
  return (
    <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 px-3 py-2">
      <p className="text-[11px] text-gray-400">{label}</p>
      <p className="text-lg font-semibold leading-tight mt-1">{value}</p>
      <p className="text-[10px] mt-0.5 text-gray-500 uppercase tracking-wide">
        {badge}
      </p>
    </div>
  );
}