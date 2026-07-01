import { useState } from 'react';
import { useAppContext } from '../context/AppContext';

const EMERGENCY_PREFS = [
    { id: 'auto_sms', label: 'Auto-send SMS on SOS', defaultOn: true },
    { id: 'share_location', label: 'Share live location with contacts', defaultOn: true },
    { id: 'loud_alarm', label: 'Play loud alarm on SOS', defaultOn: false },
];

const RECENT_ACTIVITY = [
    { label: 'Route planned — Hitech City → Jubilee Hills', time: '2 hours ago', icon: '🗺️' },
    { label: 'Safe haven viewed — Apollo Hospital', time: 'Yesterday', icon: '🏥' },
    { label: 'Incident reported — Suspicious activity', time: '3 days ago', icon: '⚠️' },
];

export default function ProfilePage() {
    const { userProfile, updateProfile, trustedContacts, addContact, removeContact } = useAppContext();

    const [editingName, setEditingName] = useState(false);
    const [nameInput, setNameInput] = useState(userProfile.name);

    const [editingCity, setEditingCity] = useState(false);
    const [cityInput, setCityInput] = useState(userProfile.city || 'Hyderabad');

    const [newContactName, setNewContactName] = useState('');
    const [newContactPhone, setNewContactPhone] = useState('');
    const [addingContact, setAddingContact] = useState(false);
    const [copySuccess, setCopySuccess] = useState(false);

    const [prefs, setPrefs] = useState(() =>
        Object.fromEntries(EMERGENCY_PREFS.map((p) => [p.id, p.defaultOn]))
    );

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (file) updateProfile({ image: URL.createObjectURL(file) });
    };

    const saveName = () => {
        if (nameInput.trim()) updateProfile({ name: nameInput.trim() });
        setEditingName(false);
    };

    const saveCity = () => {
        if (cityInput.trim()) updateProfile({ city: cityInput.trim() });
        setEditingCity(false);
    };

    const handleAddContact = () => {
        if (!newContactName.trim() || !newContactPhone.trim()) return;
        addContact({ name: newContactName.trim(), phone: newContactPhone.trim() });
        setNewContactName('');
        setNewContactPhone('');
        setAddingContact(false);
    };

    const copyPhone = () => {
        navigator.clipboard.writeText(userProfile.phone).then(() => {
            setCopySuccess(true);
            setTimeout(() => setCopySuccess(false), 2000);
        });
    };

    return (
        <div className="space-y-6">
            {/* Page header */}
            <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm uppercase tracking-[0.25em] text-brand-700">My account</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">Profile & Safety Settings</h2>
                <p className="mt-3 text-sm text-slate-500">Manage your identity, trusted contacts and emergency preferences.</p>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
                {/* ── Profile Card ──────────────────────────────── */}
                <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Profile Card</p>

                    {/* Avatar */}
                    <div className="flex items-center gap-5">
                        <label className="relative cursor-pointer group" htmlFor="avatar-upload">
                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center overflow-hidden shadow-md ring-4 ring-brand-100 transition group-hover:ring-brand-300">
                                {userProfile.image ? (
                                    <img src={userProfile.image} className="w-full h-full object-cover" alt="avatar" />
                                ) : (
                                    <span className="text-3xl font-bold text-white select-none">
                                        {userProfile.name?.[0]?.toUpperCase() ?? '?'}
                                    </span>
                                )}
                            </div>
                            <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-white border border-slate-200 shadow flex items-center justify-center text-xs">✏️</div>
                            <input id="avatar-upload" type="file" accept="image/*" hidden onChange={handleImageChange} />
                        </label>
                        <div>
                            <p className="text-lg font-semibold text-slate-900">{userProfile.name}</p>
                            <p className="text-sm text-slate-500">{userProfile.city || 'Hyderabad'}</p>
                        </div>
                    </div>

                    {/* Name */}
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                        <p className="text-xs text-slate-400 mb-1">Full Name</p>
                        {editingName ? (
                            <div className="flex gap-2">
                                <input
                                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-brand-400"
                                    value={nameInput}
                                    onChange={(e) => setNameInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && saveName()}
                                    autoFocus
                                />
                                <button onClick={saveName} className="rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white">Save</button>
                                <button onClick={() => setEditingName(false)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-500">✕</button>
                            </div>
                        ) : (
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-slate-900">{userProfile.name}</span>
                                <button onClick={() => { setNameInput(userProfile.name); setEditingName(true); }} className="text-xs text-brand-600 hover:underline">Edit</button>
                            </div>
                        )}
                    </div>

                    {/* Phone */}
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                        <p className="text-xs text-slate-400 mb-1">Phone Number</p>
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-slate-900">📞 {userProfile.phone}</span>
                            <button onClick={copyPhone} className={`text-xs font-semibold transition ${copySuccess ? 'text-emerald-600' : 'text-brand-600 hover:underline'}`}>
                                {copySuccess ? '✓ Copied' : 'Copy'}
                            </button>
                        </div>
                    </div>

                    {/* City */}
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                        <p className="text-xs text-slate-400 mb-1">Home City</p>
                        {editingCity ? (
                            <div className="flex gap-2">
                                <input
                                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-brand-400"
                                    value={cityInput}
                                    onChange={(e) => setCityInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && saveCity()}
                                    autoFocus
                                />
                                <button onClick={saveCity} className="rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white">Save</button>
                                <button onClick={() => setEditingCity(false)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-500">✕</button>
                            </div>
                        ) : (
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-slate-900">🏙️ {userProfile.city || 'Hyderabad'}</span>
                                <button onClick={() => { setCityInput(userProfile.city || 'Hyderabad'); setEditingCity(true); }} className="text-xs text-brand-600 hover:underline">Edit</button>
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Right column ─────────────────────────────── */}
                <div className="space-y-6">
                    {/* Trusted Contacts */}
                    <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Trusted Contacts</p>
                            <button
                                onClick={() => setAddingContact((v) => !v)}
                                className="rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 transition"
                            >
                                {addingContact ? 'Cancel' : '+ Add'}
                            </button>
                        </div>

                        {addingContact && (
                            <div className="mb-4 rounded-2xl border border-brand-100 bg-brand-50 p-4 space-y-2">
                                <input
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-brand-400"
                                    placeholder="Contact name"
                                    value={newContactName}
                                    onChange={(e) => setNewContactName(e.target.value)}
                                />
                                <input
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-brand-400"
                                    placeholder="Phone number"
                                    value={newContactPhone}
                                    onChange={(e) => setNewContactPhone(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleAddContact()}
                                />
                                <button
                                    onClick={handleAddContact}
                                    className="w-full rounded-xl bg-brand-600 py-2 text-sm font-semibold text-white hover:bg-brand-700 transition"
                                >
                                    Save Contact
                                </button>
                            </div>
                        )}

                        <div className="space-y-2">
                            {trustedContacts.map((c) => (
                                <div key={c.phone} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-3">
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900">{c.name}</p>
                                        <p className="text-xs text-slate-500">{c.phone}</p>
                                    </div>
                                    <button
                                        onClick={() => removeContact(c.phone)}
                                        className="text-xs text-red-400 hover:text-red-600 transition"
                                        aria-label={`Remove ${c.name}`}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                            {trustedContacts.length === 0 && (
                                <p className="text-sm text-slate-400 text-center py-4">No contacts added yet.</p>
                            )}
                        </div>
                    </div>

                    {/* Emergency Preferences */}
                    <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                        <p className="text-xs uppercase tracking-[0.3em] text-slate-500 mb-4">Emergency Preferences</p>
                        <div className="space-y-3">
                            {EMERGENCY_PREFS.map((pref) => (
                                <label key={pref.id} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-3 cursor-pointer">
                                    <span className="text-sm text-slate-700">{pref.label}</span>
                                    <input
                                        type="checkbox"
                                        checked={prefs[pref.id]}
                                        onChange={(e) => setPrefs((p) => ({ ...p, [pref.id]: e.target.checked }))}
                                        className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                                    />
                                </label>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Safety Activity */}
            <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500 mb-4">Recent Safety Activity</p>
                <div className="space-y-3">
                    {RECENT_ACTIVITY.map((item, i) => (
                        <div key={i} className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-3">
                            <span className="text-xl">{item.icon}</span>
                            <div>
                                <p className="text-sm font-medium text-slate-900">{item.label}</p>
                                <p className="text-xs text-slate-400">{item.time}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
