import { Routes, Route, Link, useLocation } from 'react-router-dom';
import MapPage from './pages/MapPage';
import RoutePlanner from './pages/RoutePlanner';
import ReportIncident from './pages/ReportIncident';
import SafeHavens from './pages/SafeHavens';
import SOSPage from './pages/SOSPage';
import ProfilePage from './pages/ProfilePage';
import { AppProvider } from './context/AppContext';

const navLinks = [
    { path: '/', label: 'Map', icon: '🗺️' },
    { path: '/route', label: 'Route Planner', icon: '🧭' },
    { path: '/report', label: 'Report', icon: '⚠️' },
    { path: '/safe-havens', label: 'Safe Havens', icon: '🏥' },
    { path: '/sos', label: 'SOS', icon: '🚨' },
    { path: '/profile', label: 'Profile', icon: '👤' },
];

function App() {
    const location = useLocation();

    return (
        <AppProvider>
            <div className="min-h-screen bg-slate-50 text-slate-900">
                <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
                        <div>
                            <p className="text-xs uppercase tracking-[0.3em] text-brand-700">Women Safety Map</p>
                            <h1 className="text-xl font-semibold text-slate-900">Safety navigation for Hyderabad region</h1>
                        </div>
                        <div className="hidden md:flex items-center gap-4 text-sm text-slate-600">
                            <span>Secure mobility</span>
                            <span className="h-4 w-px bg-slate-200" />
                            <span>Real-time risk alerts</span>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
                    <nav className="mb-6 flex flex-wrap gap-3">
                        {navLinks.map((link) => {
                            const isActive = location.pathname === link.path;
                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    className={`rounded-2xl border px-4 py-2 text-sm font-medium transition ${isActive
                                        ? 'border-brand-600 bg-brand-600 text-white shadow-md'
                                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                                        }`}
                                >
                                    {link.icon} {link.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="rounded-[32px] bg-white p-4 shadow-sm sm:p-6">
                        <Routes location={location}>
                            <Route path="/" element={<MapPage />} />
                            <Route path="/route" element={<RoutePlanner />} />
                            <Route path="/report" element={<ReportIncident />} />
                            <Route path="/safe-havens" element={<SafeHavens />} />
                            <Route path="/sos" element={<SOSPage />} />
                            <Route path="/profile" element={<ProfilePage />} />
                        </Routes>
                    </div>
                </main>
            </div>
        </AppProvider>
    );
}

export default App;
