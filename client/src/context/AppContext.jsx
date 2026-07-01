import { createContext, useContext, useEffect, useState } from 'react';

const AppContext = createContext(null);

const DEFAULT_PROFILE = {
    name: 'Butta Siri',
    phone: '+91 9603898337',
    city: 'Hyderabad',
    image: null,
};

const DEFAULT_CONTACTS = [
    { name: 'Madhuri', phone: '+91 9876543210' },
    { name: 'Hansika', phone: '+91 9123456789' },
    { name: 'Suvidha', phone: '+91 9988776655' },
];

export function AppProvider({ children }) {
    // ── Live Location (watchPosition) ──────────────────────────────────────
    const [liveLocation, setLiveLocation] = useState(null);
    const [locationError, setLocationError] = useState(null);

    useEffect(() => {
        if (!navigator.geolocation) {
            setLocationError('Geolocation not supported');
            return;
        }
        const watchId = navigator.geolocation.watchPosition(
            (pos) => {
                setLiveLocation({
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude,
                    name: 'Current Location',
                });
            },
            (err) => {
                console.warn('[AppContext] Location error:', err.message);
                setLocationError(err.message);
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
        );
        return () => navigator.geolocation.clearWatch(watchId);
    }, []);

    // ── User Profile ───────────────────────────────────────────────────────
    const [userProfile, setUserProfile] = useState(() => {
        try {
            const saved = localStorage.getItem('wsm_profile');
            return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
        } catch {
            return DEFAULT_PROFILE;
        }
    });

    const updateProfile = (updates) => {
        setUserProfile((prev) => {
            const next = { ...prev, ...updates };
            localStorage.setItem('wsm_profile', JSON.stringify(next));
            return next;
        });
    };

    // ── Trusted Contacts ───────────────────────────────────────────────────
    const [trustedContacts, setTrustedContacts] = useState(() => {
        try {
            const saved = localStorage.getItem('wsm_contacts');
            return saved ? JSON.parse(saved) : DEFAULT_CONTACTS;
        } catch {
            return DEFAULT_CONTACTS;
        }
    });

    const addContact = (contact) => {
        setTrustedContacts((prev) => {
            const next = [...prev, contact];
            localStorage.setItem('wsm_contacts', JSON.stringify(next));
            return next;
        });
    };

    const removeContact = (phone) => {
        setTrustedContacts((prev) => {
            const next = prev.filter((c) => c.phone !== phone);
            localStorage.setItem('wsm_contacts', JSON.stringify(next));
            return next;
        });
    };

    return (
        <AppContext.Provider
            value={{
                liveLocation,
                locationError,
                userProfile,
                updateProfile,
                trustedContacts,
                addContact,
                removeContact,
            }}
        >
            {children}
        </AppContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAppContext() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error('useAppContext must be used inside <AppProvider>');
    return ctx;
}
