export default function RouteCard({ route, rank }) {
    const safetyLabel = rank === 1 ? 'Safest route' : 'Alternative route';
    const riskLabel = route.riskScore.toFixed(0);
    const scoreClass = rank === 1 ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-100 text-slate-900';

    return (
        <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-slate-500">{safetyLabel}</p>
                    <h3 className="mt-2 text-lg font-semibold text-slate-900">{route.name}</h3>
                </div>
                <span className={`rounded-full px-3 py-1 text-sm font-semibold ${scoreClass}`}>
                    Score {route.score.toFixed(0)}
                </span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-slate-50 p-3">
                    <p className="text-xs uppercase text-slate-500">Distance</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{route.distance.toFixed(1)} km</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3">
                    <p className="text-xs uppercase text-slate-500">Duration</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{route.duration} min</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3">
                    <p className="text-xs uppercase text-slate-500">Risk</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{riskLabel}</p>
                </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600">{route.summary}</p>
        </article>
    );
}
