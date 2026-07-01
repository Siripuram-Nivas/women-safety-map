import { useState } from 'react';
import MapCanvas from '../components/MapCanvas';
import useSafeHavens from '../hooks/useSafeHavens';
import { useAppContext } from '../context/AppContext';
import { openGoogleMaps } from '../services/maps/mapUtils';
import { HAVEN_CATEGORIES } from '../services/location/getNearbySafeHavens';

const TYPE_COLOR = {
    Police:       'bg-blue-50 text-blue-700 border-blue-200',
    Hospital:     'bg-red-50 text-red-700 border-red-200',
    Pharmacy:     'bg-purple-50 text-purple-700 border-purple-200',
    Cafe:         'bg-amber-50 text-amber-700 border-amber-200',
    'Women Help': 'bg-pink-50 text-pink-700 border-pink-200',
    Metro:        'bg-emerald-50 text-emerald-700 border-emerald-200',
};
const TYPE_ICON = { Police:'🚔', Hospital:'🏥', Pharmacy:'💊', Cafe:'☕', 'Women Help':'🤝', Metro:'🚇' };

export default function SafeHavens() {
    const { liveLocation } = useAppContext();
    const [activeCategory, setActiveCategory] = useState('all');
    const { havens, loading } = useSafeHavens(liveLocation, activeCategory);

    return (
        <div className="space-y-6">
            <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm uppercase tracking-[0.25em] text-brand-700">Safe havens</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">Nearby Safety Support</h2>
                <p className="mt-3 max-w-2xl text-sm text-slate-500">
                    {liveLocation ? 'Sorted by distance from your current location.' : 'Enable location access to sort by proximity.'}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                    {HAVEN_CATEGORIES.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setActiveCategory(cat.id)}
                            className={`rounded-2xl border px-4 py-2 text-sm font-medium transition ${activeCategory === cat.id ? 'border-brand-600 bg-brand-600 text-white shadow-sm' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
                        >
                            {cat.icon} {cat.label}
                        </button>
                    ))}
                </div>
            </div>

            <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                <div className="rounded-[32px] border border-slate-200 bg-slate-50 p-4 shadow-sm">
                    <div className="rounded-[28px] overflow-hidden border border-slate-200 bg-white shadow-inner">
                        <MapCanvas showRisk={false} />
                    </div>
                </div>

                <aside>
                    <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-5">
                            <p className="text-xs uppercase tracking-[0.25em] text-brand-700">Location list</p>
                            {havens.length > 0 && (
                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">{havens.length} places</span>
                            )}
                        </div>
                        <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                            {loading ? (
                                [...Array(4)].map((_, i) => (
                                    <div key={i} className="rounded-2xl border border-slate-100 bg-slate-50 p-4 animate-pulse h-20" />
                                ))
                            ) : havens.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
                                    <p className="text-slate-400 text-sm">No places found for this category.</p>
                                </div>
                            ) : (
                                havens.map((haven, index) => {
                                    const colorClass = TYPE_COLOR[haven.type] || 'bg-slate-50 text-slate-700 border-slate-200';
                                    const icon = TYPE_ICON[haven.type] || '📍';
                                    const hasCoords = haven.lat != null && haven.lng != null;
                                    return (
                                        <div key={haven.id ?? `hav-${index}`} className="rounded-2xl border border-slate-100 bg-slate-50 p-4 shadow-sm hover:shadow-md transition">
                                            <div className="flex items-start gap-3">
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <p className="text-sm font-semibold text-slate-900">{haven.name}</p>
                                                        <span className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium ${colorClass}`}>{icon} {haven.type}</span>
                                                    </div>
                                                    <p className="mt-1 text-xs text-slate-500">{haven.address}</p>
                                                    {haven.distanceKm != null && (
                                                        <p className="mt-1 text-xs text-brand-600 font-medium">📍 {haven.distanceKm.toFixed(1)} km away</p>
                                                    )}
                                                </div>
                                            </div>
                                            {hasCoords && (
                                                <button
                                                    onClick={() => openGoogleMaps(haven.lat, haven.lng, haven.name)}
                                                    className="mt-3 w-full rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
                                                >
                                                    🗺️ Open in Google Maps
                                                </button>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </aside>
            </section>
        </div>
    );
}
