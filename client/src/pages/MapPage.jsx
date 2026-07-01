import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MapCanvas from '../components/MapCanvas';

export default function MapPage() {
    const [showRisk, setShowRisk] = useState(true);
    const navigate = useNavigate();

    return (
        <div className="space-y-6">
            <section className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
                <div className="space-y-4">
                    <div className="rounded-[32px] border border-slate-200 bg-slate-50 p-6 shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <p className="text-sm uppercase tracking-[0.25em] text-brand-700">Live risk map</p>
                                <h2 className="mt-2 text-2xl font-semibold text-slate-900">Hyderabad safety heatmap</h2>
                            </div>
                            <div className="rounded-3xl bg-white p-4 shadow-sm">
                                <p className="text-sm font-semibold text-slate-900">Risk layer</p>
                                <label className="mt-3 inline-flex items-center gap-3 text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={showRisk}
                                        onChange={() => setShowRisk((value) => !value)}
                                        className="h-5 w-5 rounded border-slate-300 text-brand-600"
                                    />
                                    <span>{showRisk ? 'On' : 'Off'}</span>
                                </label>
                            </div>
                        </div>
                        <div className="mt-6">
                            <div className="rounded-[32px] overflow-hidden border border-slate-200 bg-white p-1 shadow-inner">
                                <MapCanvas showRisk={showRisk} />
                            </div>
                        </div>
                    </div>
                </div>

                <aside className="space-y-4">
                    <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                        <p className="text-sm uppercase tracking-[0.25em] text-brand-700">Safety pulse</p>
                        <h3 className="mt-2 text-xl font-semibold text-slate-900">Risk zones nearby</h3>
                        <div className="mt-5 space-y-4">
                            {[
                                { label: 'Low risk', value: '0-30', color: 'bg-emerald-100 text-emerald-700' },
                                { label: 'Medium risk', value: '31-55', color: 'bg-amber-100 text-amber-700' },
                                { label: 'Elevated risk', value: '56-75', color: 'bg-orange-100 text-orange-700' },
                                { label: 'High risk', value: '76-100', color: 'bg-red-100 text-red-700' },
                            ].map((item) => (
                                <div key={item.label} className="flex items-center justify-between rounded-3xl border border-slate-200 p-4">
                                    <span className="font-medium text-slate-700">{item.label}</span>
                                    <span className={`rounded-full px-3 py-1 text-sm font-semibold ${item.color}`}>{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                        <p className="text-sm uppercase tracking-[0.25em] text-brand-700">Quick actions</p>
                        <div className="mt-5 grid gap-3">
                            <button
                                onClick={() => navigate('/route')}
                                className="rounded-3xl bg-brand-600 px-5 py-4 text-left text-white shadow-sm hover:bg-brand-700"
                            >
                                View safe route options
                            </button>
                            <button
                                onClick={() => navigate('/report')}
                                className="rounded-3xl border border-slate-200 bg-white px-5 py-4 text-left text-slate-700 hover:bg-slate-50"
                            >
                                Report a nearby incident
                            </button>
                        </div>
                    </div>
                </aside>
            </section>
        </div>
    );
}
