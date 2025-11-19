import AttackMap from "./components/AttackMap.jsx";
import AttackStats from "./components/AttackStats.jsx";
import { useEffect, useState } from "react";

export default function App() {
  const [attacks, setAttacks] = useState([]);
  const [status, setStatus] = useState("Connecting...");

  useEffect(() => {
    const wsUrl =
      import.meta.env.VITE_ATTACK_WS_URL || "ws://localhost:4000";

    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      setStatus("Live");
    };

    ws.onclose = () => {
      setStatus("Disconnected");
    };

    ws.onerror = () => {
      setStatus("Error");
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.kind === "attack") {
          const attack = msg.data;
          setAttacks((prev) => [...prev.slice(-120), attack]); // keep last 120
        }
      } catch (e) {
        console.error("Invalid message", e);
      }
    };

    return () => ws.close();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-slate-950 to-zinc-900 text-white">
      <div className="max-w-6xl mx-auto px-4 py-6 md:py-10 space-y-6">
        <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
          <div>
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">
              Live Cyber Attack Map
            </h1>
            <p className="mt-1 text-sm md:text-base text-gray-400 max-w-xl">
              Real-time visualization of simulated cyber attacks across the
              globe. Built with WebSockets, Mapbox GL, and a custom Node
              backend.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
                status === "Live"
                  ? "bg-emerald-500/10 text-emerald-300"
                  : status === "Connecting..."
                  ? "bg-yellow-500/10 text-yellow-300"
                  : "bg-red-500/10 text-red-300"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  status === "Live"
                    ? "bg-emerald-400 animate-pulse"
                    : status === "Connecting..."
                    ? "bg-yellow-400"
                    : "bg-red-400"
                }`}
              ></span>
              {status}
            </span>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="lg:col-span-2">
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl shadow-xl overflow-hidden">
              <AttackMap attacks={attacks} />
            </div>
          </section>

          <section>
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl shadow-xl p-4 sm:p-5 h-full">
              <AttackStats attacks={attacks} />
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}