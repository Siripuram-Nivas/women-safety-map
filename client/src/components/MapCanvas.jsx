import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { fetchIncidents, fetchRiskData, fetchSafeHavens } from '../api';
import MapLoader from './MapLoader';
import HeatmapLayer from './HeatmapLayer';

// Fix leaflet default icons for Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
});

const havenIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const incidentIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

export default function MapCanvas({ showRisk = true }) {
    const [loading, setLoading] = useState(true);
    const [incidents, setIncidents] = useState([]);
    const [riskPoints, setRiskPoints] = useState([]);
    const [safeHavens, setSafeHavens] = useState([]);

    useEffect(() => {
        let mounted = true;
        async function loadData() {
            try {
                const [incList, riskData, havensResp] = await Promise.all([
                    fetchIncidents(),
                    fetchRiskData(),
                    fetchSafeHavens(),
                ]);
                
                if (mounted) {
                    setIncidents(Array.isArray(incList) ? incList : []);
                    setRiskPoints(riskData?.points || []);
                    setSafeHavens(havensResp?.safeHavens || []);
                }
            } catch (err) {
                console.warn('[MapCanvas] Failed to load data:', err);
            } finally {
                if (mounted) setLoading(false);
            }
        }
        loadData();
        return () => { mounted = false; };
    }, []);

    return (
        <div className="relative h-[480px] overflow-hidden rounded-[28px] border border-slate-200 bg-slate-100 shadow-sm z-0">
            {loading && <MapLoader />}
            <MapContainer
                center={[17.3850, 78.4867]}
                zoom={11}
                style={{ height: '100%', width: '100%', zIndex: 0 }}
                scrollWheelZoom={true}
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                
                <HeatmapLayer points={riskPoints} showRisk={showRisk} />

                {incidents.map((incident, i) => (
                    <Marker key={incident.id || `inc-${i}`} position={[incident.lat, incident.lng]} icon={incidentIcon}>
                        <Popup>
                            <div className="font-sans">
                                <strong className="block text-red-600">{incident.type}</strong>
                                <span className="text-xs font-semibold text-slate-500">Severity: {incident.severity}</span>
                                <p className="text-sm mt-1">{incident.description}</p>
                            </div>
                        </Popup>
                    </Marker>
                ))}

                {safeHavens.map((haven, i) => (
                    <Marker key={haven.id || `hav-${i}`} position={[haven.lat, haven.lng]} icon={havenIcon}>
                        <Popup>
                            <div className="font-sans">
                                <strong className="block text-green-600">{haven.name}</strong>
                                <span className="text-xs text-slate-500">{haven.type}</span>
                                <p className="text-sm mt-1">{haven.address}</p>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}
