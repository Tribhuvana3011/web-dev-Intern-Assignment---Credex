import { readShare } from "@/lib/storage";
import { optimize } from "@/lib/cost-engine";
import { notFound } from "next/navigation";
export default async function SharePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const workload = await readShare(id);
    const result = optimize(workload);
    return <main className="shareShell"><p className="eyebrow">METERLINE / SHARED REPORT</p><h1>{workload.name}</h1><p>Estimated monthly spend</p><div className="bigNumber">${result.baselineTotal.toFixed(2)}</div><div className="shareGrid"><div><small>Current</small><b>${result.baselineTotal.toFixed(2)}</b></div><div><small>Optimized</small><b>${result.optimizedTotal.toFixed(2)}</b></div><div><small>Potential savings</small><b>${result.monthlySavings.toFixed(2)}</b></div></div><p className="muted">Directional estimate using illustrative demo pricing. Verify prices and model quality before making purchasing decisions.</p><a href="/">Build your own estimate →</a></main>;
  } catch { notFound(); }
}