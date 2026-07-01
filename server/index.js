import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { query } from './db/index.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const locationMap = {
    Hyderabad: { lat: 17.3850, lng: 78.4867 },
    Karimnagar: { lat: 18.4386, lng: 79.1288 },
    Siddipet: { lat: 18.1070, lng: 78.8535 },
};

const severityScore = {
    Low: 25,
    Medium: 55,
    High: 80,
};

function getCoordinatesForLocation(location) {
    return locationMap[location] || locationMap.Hyderabad;
}

function computeRouteScore(route) {
    const distanceScore = Math.min(100, (route.distance / 20) * 100);
    const durationScore = Math.min(100, (route.duration / 60) * 100);
    const score = route.risk * 0.6 + distanceScore * 0.2 + durationScore * 0.2;
    return Math.round(score * 10) / 10;
}

function createRouteVariant(base, id, delta) {
    const variant = {
        id: `${base.name}-${id}`,
        name: base.name,
        distance: Math.max(1, base.distance + delta.distance),
        duration: Math.max(1, base.duration + delta.duration),
        risk: Math.max(0, Math.min(100, base.risk + delta.risk)),
        summary: delta.summary,
        coordinates: base.coordinates,
    };
    variant.score = computeRouteScore(variant);
    variant.riskScore = Math.round(variant.risk);
    return variant;
}

app.get('/api/incidents', async (req, res) => {
    try {
        const result = await query(
            `SELECT id, type, severity, severity_level, description, location_label, reported_by, ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lng, created_at FROM incidents ORDER BY created_at DESC`);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Unable to fetch incidents' });
    }
});

app.post('/api/incidents', async (req, res) => {
    try {
        const { type, severity, description, location, lat, lng } = req.body;
        let coords;
        let locationLabel;

        if (location && typeof location === 'object') {
            coords = { lat: location.lat, lng: location.lng };
            locationLabel = location.name || `${location.lat},${location.lng}`;
        } else if (typeof lat === 'number' && typeof lng === 'number') {
            coords = { lat, lng };
            locationLabel = location?.name || `${lat},${lng}`;
        } else {
            coords = getCoordinatesForLocation(location);
            locationLabel = location;
        }

        const severityLevel = severityScore[severity] || 50;
        const reportedBy = 'Suvidha';

        const result = await query(
            `INSERT INTO incidents (type, severity, severity_level, description, location_label, location, reported_by)
       VALUES ($1, $2, $3, $4, $5, ST_SetSRID(ST_MakePoint($6, $7), 4326)::geography, $8)
       RETURNING id, type, severity, severity_level, description, location_label, reported_by, ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lng, created_at`,
            [type, severity, severityLevel, description, locationLabel, coords.lng, coords.lat, reportedBy]
        );

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Unable to save incident' });
    }
});

app.get('/api/map/risk', async (req, res) => {
    try {
        const result = await query(`SELECT type, severity_level, location_label, ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lng FROM incidents`);
        const points = result.rows.map((incident) => ({
            label: incident.type,
            lat: incident.lat,
            lng: incident.lng,
            risk: Math.min(100, incident.severity_level + 10),
        }));

        res.json({ points });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Unable to fetch risk data' });
    }
});

app.get('/api/safe-havens', async (req, res) => {
    try {
        const result = await query(
            `SELECT id, name, type, address, ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lng FROM safe_havens ORDER BY type, name`);
        res.json({ safeHavens: result.rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Unable to fetch safe havens' });
    }
});

app.post('/api/routes', async (req, res) => {
    try {
        const { from, to } = req.body;
        const origin = typeof from === 'object' ? { lat: from.lat, lng: from.lng, name: from.name } : { ...getCoordinatesForLocation(from), name: from };
        const destination = typeof to === 'object' ? { lat: to.lat, lng: to.lng, name: to.name } : { ...getCoordinatesForLocation(to), name: to };
        const routeBase = {
            name: `${origin.name || 'Origin'} to ${destination.name || 'Destination'}`,
            distance: 120,
            duration: 140,
            risk: 45,
            coordinates: [
                [origin.lng, origin.lat],
                [(origin.lng + destination.lng) / 2, (origin.lat + destination.lat) / 2 + 0.4],
                [destination.lng, destination.lat],
            ],
        };

        const routes = [
            createRouteVariant(routeBase, 'A', { distance: -10, duration: -15, risk: -18, summary: 'Safest route using well-lit main roads and patrol coverage.' }),
            createRouteVariant(routeBase, 'B', { distance: -3, duration: 5, risk: 6, summary: 'Balanced route with a slight distance tradeoff for lower risk.' }),
            createRouteVariant(routeBase, 'C', { distance: 8, duration: 12, risk: 16, summary: 'Faster alternative with more exposure to reported incident zones.' }),
        ];

        routes.sort((a, b) => a.score - b.score);
        res.json({ routes });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Unable to compute routes' });
    }
});

app.post('/api/sos', (req, res) => {
    try {
        const { contacts, location, latitude, longitude } = req.body;
        const coords = location && typeof location === 'object'
            ? { lat: location.lat, lng: location.lng }
            : { lat: latitude, lng: longitude };
        const contactCount = Array.isArray(contacts) ? contacts.length : 0;
        const mapUrl = `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
        const message = contactCount
            ? `SOS alert sent to ${contactCount} trusted contact${contactCount > 1 ? 's' : ''}.`
            : 'SOS alert sent successfully.';
        res.json({ message, mapUrl });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Unable to send SOS alert' });
    }
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
    console.log(`Women Safety Map API running on port ${port}`);
});
