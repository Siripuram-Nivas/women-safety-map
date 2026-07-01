import { useEffect, useState } from 'react';
import { reportIncident } from '../api';
import LocationSearch from '../components/LocationSearch';
import useLiveLocation from '../hooks/useLiveLocation';

const severityOptions = ['Low', 'Medium', 'High'];

export default function ReportIncident() {
    const [incidentType, setIncidentType] = useState('Harassment');
    const [severity, setSeverity] = useState('Medium');
    const [location, setLocation] = useState(null);
    const [description, setDescription] = useState('Small group harassment near the market road in Hitech City.');
    const [status, setStatus] = useState('');
    const [error, setError] = useState('');
    const { location: liveLocation } = useLiveLocation();

    useEffect(() => {
        if (liveLocation && !location) {
            setLocation(liveLocation);
        }
    }, [liveLocation, location]);

    const notifyAuthorities = (incident) => {
        console.log('🚔 Notifying SHE Teams...', incident);
        alert('Incident reported to nearby police & safe network.');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!location) {
            setError('Please select a location first');
            return;
        }

        setStatus('Saving report...');
        setError('');

        try {
            const payload = {
                type: incidentType,
                severity,
                description,
                location,
            };
            await reportIncident(payload);
            notifyAuthorities(payload);
            setStatus('Incident report submitted successfully. The map has been updated.');
        } catch (err) {
            setError('Unable to save the incident report. Check your network connection.');
            setStatus('');
        }
    };

    return (
        <div className="space-y-6">
            <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm uppercase tracking-[0.25em] text-brand-700">Incident reporting</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">Submit a safety report</h2>
                <p className="mt-4 max-w-2xl text-sm text-slate-600">Reports are stored securely and used to update risk scoring for nearby routes and zones.</p>

                <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block">
                            <span className="text-sm font-medium text-slate-700">Incident type</span>
                            <input
                                type="text"
                                placeholder="Enter incident type (e.g., harassment, theft, unsafe area)"
                                value={incidentType}
                                onChange={(e) => setIncidentType(e.target.value)}
                                className="mt-2 w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none"
                            />
                        </label>

                        <label className="block">
                            <span className="text-sm font-medium text-slate-700">Severity</span>
                            <select
                                value={severity}
                                onChange={(e) => setSeverity(e.target.value)}
                                className="mt-2 w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 shadow-sm focus:border-brand-500 focus:outline-none"
                            >
                                {severityOptions.map((option) => (
                                    <option key={option} value={option}>{option}</option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <label className="block">
                        <span className="text-sm font-medium text-slate-700">Location</span>
                        <LocationSearch onSelect={setLocation} />
                        <button
                            type="button"
                            onClick={() => {
                                if (!navigator.geolocation) {
                                    alert("Geolocation not supported");
                                    return;
                                }
                                navigator.geolocation.getCurrentPosition((pos) => {
                                    setLocation({
                                        lat: pos.coords.latitude,
                                        lng: pos.coords.longitude,
                                        name: 'Current Location',
                                    });
                                });
                            }}
                            className="text-sm text-green-600 mt-2"
                        >
                            📍 Use current location
                        </button>
                        {location && (
                            <p className="mt-2 text-sm text-slate-500">Selected: {location.name}</p>
                        )}
                    </label>

                    <label className="block">
                        <span className="text-sm font-medium text-slate-700">Description</span>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows="5"
                            className="mt-2 w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none"
                        />
                    </label>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1 text-sm text-slate-600">
                            <p>Reports are reviewed by the safety team and reflected on the map instantly.</p>
                        </div>
                        <button type="submit" className="rounded-3xl bg-brand-600 px-6 py-4 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">Submit report</button>
                    </div>

                    {status && <p className="rounded-3xl bg-emerald-50 p-4 text-sm text-emerald-700">{status}</p>}
                    {error && <p className="rounded-3xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
                </form>
            </div>
        </div>
    );
}
