import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';

export default function HeatmapLayer({ points, showRisk }) {
    const map = useMap();

    useEffect(() => {
        if (!showRisk) return;

        // Leaflet Heat expects [lat, lng, intensity]
        const heatPoints = points.map((p) => [p.lat, p.lng, p.risk / 100]);
        
        const heatLayer = L.heatLayer(heatPoints, {
            radius: 35,
            blur: 25,
            maxZoom: 14,
            gradient: {
                0.2: '#16a34a', // Low risk (green)
                0.5: '#facc15', // Medium risk (yellow)
                0.7: '#f97316', // Elevated risk (orange)
                1.0: '#dc2626', // High risk (red)
            }
        });

        heatLayer.addTo(map);

        return () => {
            map.removeLayer(heatLayer);
        };
    }, [map, points, showRisk]);

    return null;
}
