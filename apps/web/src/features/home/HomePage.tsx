import { useQuery } from "@tanstack/react-query";

import { getHealth } from "../../services/api";

export function HomePage() {
  const health = useQuery({ queryKey: ["health"], queryFn: getHealth, refetchInterval: 10_000 });

  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold">Welcome to Doky</h1>
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="font-medium">System status</h2>
        {health.isPending && <p className="mt-2 text-slate-600">Checking…</p>}
        {health.isError && <p className="mt-2 text-red-700">Server unreachable.</p>}
        {health.data && (
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="text-slate-500">Server</dt>
            <dd>ok (v{health.data.version})</dd>
            <dt className="text-slate-500">LLM runtime</dt>
            <dd className={health.data.llm.reachable ? "text-teal-700" : "text-amber-700"}>
              {health.data.llm.provider} at {health.data.llm.base_url} —{" "}
              {health.data.llm.reachable ? "reachable" : "not reachable"}
            </dd>
            <dt className="text-slate-500">Model</dt>
            <dd>{health.data.llm.model ?? "not configured"}</dd>
          </dl>
        )}
      </div>
    </section>
  );
}
