import { useEffect, useState } from 'react';
import { sendSOS } from '../api';
import LocationSearch from '../components/LocationSearch';
import { useAppContext } from '../context/AppContext';
import { buildMapsLink } from '../services/maps/mapUtils';

export default function SOSPage() {
    const { liveLocation, trustedContacts } = useAppContext();

    const [status, setStatus] = useState('idle'); // idle | loading | success
    const [message, setMessage] = useState('');
    const [link, setLink] = useState('');
    const [error, setError] = useState('');
    const [selectedContacts, setSelectedContacts] = useState([]);
    const [location, setLocation] = useState(null);

    // Auto-fill location from live location
    useEffect(() => {
        if (liveLocation && !location) setLocation(liveLocation);
    }, [liveLocation, location]);

    const toggleContact = (contact, checked) => {
        setSelectedContacts((prev) =>
            checked ? [...prev, contact] : prev.filter((c) => c.phone !== contact.phone)
        );
    };

    const handleSOS = async () => {
        if (!selectedContacts.length) { setError('Please select at least one trusted contact.'); return; }
        if (!location) { setError('Please choose a location or use your current location.'); return; }

        setStatus('loading');
        setError('');
        setMessage('');
        setLink('');

        try {
            const response = await sendSOS({ contacts: selectedContacts, location, timestamp: new Date().toISOString() });
            const mapsLink = response.mapUrl || buildMapsLink(location.lat, location.lng);
            setMessage(response.message || 'SOS alert sent successfully.');
            setLink(mapsLink);
            setStatus('success');
            // Auto-open Google Maps so responders can see the location immediately
            window.open(mapsLink, '_blank', 'noopener');
        } catch (err) {
            console.error('[SOS]', err);
            setError('Unable to send the SOS alert. Please try again.');
            setStatus('idle');
        }
    };

    const handleUseCurrentLocation = () => {
        if (!navigator.geolocation) { alert('Geolocation not supported'); return; }
        navigator.geolocation.getCurrentPosition((pos) =>
            setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, name: 'Current Location' })
        );
    };

    const reset = () => { setStatus('idle'); setMessage(''); setLink(''); setError(''); };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm uppercase tracking-[0.25em] text-brand-700">SOS system</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">Emergency alert activated</h2>
                <p className="mt-3 max-w-2xl text-sm text-slate-600">
                    One tap sends an alert with your GPS location and automatically opens Google Maps for first responders.
                </p>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1fr_0.7fr]">
                {/* Main SOS panel */}
                <div className="rounded-[32px] border border-red-200 bg-red-50 p-8 shadow-sm">
                    <p className="text-sm uppercase tracking-[0.3em] text-red-700">Emergency</p>
                    <h3 className="mt-3 text-3xl font-semibold text-red-900">One-click SOS</h3>

                    {/* Contact selector */}
                    <div className="mt-8">
                        <h4 className="font-semibold text-slate-900 mb-3">Select Emergency Contacts</h4>
                        {trustedContacts.length === 0 ? (
                            <p className="text-sm text-slate-400">No contacts saved. Add contacts in your Profile.</p>
                        ) : (
                            <div className="space-y-2">
                                {trustedContacts.map((contact, i) => (
                                    <label key={i} className="flex items-center gap-3 rounded-2xl border border-red-100 bg-white p-3 cursor-pointer hover:bg-red-50 transition">
                                        <input
                                            type="checkbox"
                                            checked={selectedContacts.some((c) => c.phone === contact.phone)}
                                            onChange={(e) => toggleContact(contact, e.target.checked)}
                                            className="h-4 w-4 rounded border-slate-300 text-red-600 focus:ring-red-500"
                                        />
                                        <div>
                                            <p className="text-sm font-semibold text-slate-900">{contact.name}</p>
                                            <p className="text-xs text-slate-500">{contact.phone}</p>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Location */}
                    <div className="mt-6">
                        <h4 className="font-semibold text-slate-900 mb-3">Your Location</h4>
                        <LocationSearch onSelect={setLocation} />
                        <button
                            type="button"
                            onClick={handleUseCurrentLocation}
                            className="mt-2 text-sm text-brand-600 hover:underline"
                        >
                            📍 Use current location
                        </button>
                        {location && (
                            <p className="mt-2 text-sm text-slate-500">
                                ✓ {location.name || `${location.lat?.toFixed(4)}, ${location.lng?.toFixed(4)}`}
                            </p>
                        )}
                    </div>

                    {/* SOS Button */}
                    {status === 'idle' && (
                        <button
                            id="sos-activate-btn"
                            onClick={handleSOS}
                            className="mt-8 w-full inline-flex items-center justify-center gap-3 rounded-3xl bg-red-600 px-8 py-5 text-base font-bold text-white shadow-lg hover:bg-red-700 active:scale-95 transition-transform"
                            style={{ animation: 'sos-pulse 2s infinite' }}
                        >
                            🚨 Activate SOS Alert
                        </button>
                    )}

                    {status === 'loading' && (
                        <div className="mt-8 flex flex-col items-center gap-3">
                            <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
                            <p className="text-sm text-slate-700 font-medium">Sending emergency alert…</p>
                        </div>
                    )}

                    {status === 'success' && (
                        <div className="mt-8 text-center space-y-3">
                            <div className="text-5xl">✅</div>
                            <h3 className="text-xl font-bold text-slate-900">Emergency Alert Sent!</h3>
                            <p className="text-sm text-slate-600">Your location has been shared. Google Maps opened automatically.</p>
                            <button onClick={reset} className="mt-2 rounded-2xl border border-slate-200 bg-white px-5 py-2 text-sm text-slate-600 hover:bg-slate-50 transition">
                                Reset
                            </button>
                        </div>
                    )}

                    {error && <p className="mt-5 rounded-2xl bg-red-100 p-4 text-sm text-red-700 font-medium">{error}</p>}
                </div>

                {/* Info sidebar */}
                <div className="space-y-4">
                    {message && status === 'success' && (
                        <div className="rounded-[32px] border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
                            <p className="text-sm font-semibold text-emerald-800 mb-2">Alert confirmation</p>
                            <p className="text-sm text-emerald-700">{message}</p>
                            {link && (
                                <a
                                    href={link}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline"
                                >
                                    🗺️ Open location in Google Maps →
                                </a>
                            )}
                        </div>
                    )}

                    <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                        <p className="text-xs uppercase tracking-[0.3em] text-slate-500 mb-4">What happens when you activate SOS</p>
                        <ol className="space-y-3 text-sm text-slate-600 list-decimal list-inside">
                            <li>Alert sent to selected trusted contacts</li>
                            <li>Your GPS coordinates are captured</li>
                            <li>Google Maps opens with your location</li>
                            <li>A shareable link is generated for responders</li>
                        </ol>
                    </div>

                    <div className="rounded-[32px] border border-slate-200 bg-slate-50 p-6 shadow-sm">
                        <p className="text-xs uppercase tracking-[0.3em] text-slate-500 mb-3">Emergency numbers</p>
                        <div className="space-y-2 text-sm">
                            {[['Police', '100'], ['Ambulance', '108'], ['Women Helpline', '1091'], ['Disaster', '112']].map(([name, num]) => (
                                <div key={num} className="flex justify-between items-center rounded-xl border border-slate-200 bg-white px-3 py-2">
                                    <span className="text-slate-700">{name}</span>
                                    <a href={`tel:${num}`} className="font-bold text-brand-700 hover:underline">{num}</a>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes sos-pulse {
                    0%, 100% { box-shadow: 0 0 0 0 rgba(220,38,38,0.4); }
                    50% { box-shadow: 0 0 0 12px rgba(220,38,38,0); }
                }
            `}</style>
        </div>
    );
}
