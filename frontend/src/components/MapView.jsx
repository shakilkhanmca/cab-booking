import React, { useEffect, useRef } from 'react';

// Leaflet Map Component – uses OpenStreetMap (free, no API key)
export default function MapView({ center = [28.6139, 77.2090], markers = [], route = [], onMapClick }) {
    const mapRef = useRef(null);
    const mapInstance = useRef(null);
    const markerLayerRef = useRef(null);
    const routeLayerRef = useRef(null);

    useEffect(() => {
        if (mapInstance.current) return;

        // Dynamically import Leaflet to avoid SSR issues
        import('leaflet').then(L => {
            const map = L.map(mapRef.current, {
                center,
                zoom: 13,
                zoomControl: true,
            });

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
                maxZoom: 19,
            }).addTo(map);

            markerLayerRef.current = L.layerGroup().addTo(map);
            routeLayerRef.current = L.layerGroup().addTo(map);

            if (onMapClick) {
                map.on('click', (e) => {
                    onMapClick([e.latlng.lat, e.latlng.lng]);
                });
            }

            mapInstance.current = { map, L };
        });

        return () => {
            if (mapInstance.current?.map) {
                mapInstance.current.map.remove();
                mapInstance.current = null;
            }
        };
    }, []);

    // Update markers when props change
    useEffect(() => {
        if (!mapInstance.current) return;
        const { map, L } = mapInstance.current;

        markerLayerRef.current?.clearLayers();

        markers.forEach(({ pos, icon, label }) => {
            const divIcon = L.divIcon({
                html: `<div style="font-size:24px;line-height:1;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.5))">${icon}</div>`,
                className: '',
                iconSize: [30, 30],
                iconAnchor: [15, 30],
            });

            const marker = L.marker(pos, { icon: divIcon })
                .bindPopup(`<strong>${label}</strong>`, { className: 'cab-popup' });

            markerLayerRef.current?.addLayer(marker);
        });
    }, [markers]);

    // Draw route line
    useEffect(() => {
        if (!mapInstance.current || route.length < 2) return;
        const { L } = mapInstance.current;

        routeLayerRef.current?.clearLayers();

        const polyline = L.polyline(route, {
            color: '#6C63FF',
            weight: 4,
            opacity: 0.8,
            dashArray: '8, 4',
        });

        routeLayerRef.current?.addLayer(polyline);
    }, [route]);

    return (
        <div style={{ width: '100%', height: '100%', position: 'relative' }}>
            <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
            <style>{`
        .leaflet-container { background: #0d1220; font-family: Inter, sans-serif; }
        .leaflet-tile-pane { filter: brightness(0.85) saturate(1.1); }
        .cab-popup .leaflet-popup-content-wrapper {
          background: #111827;
          color: #F1F5F9;
          border: 1px solid rgba(108,99,255,0.3);
          border-radius: 10px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.5);
        }
        .cab-popup .leaflet-popup-tip { background: #111827; }
        .leaflet-control-zoom a {
          background: #111827 !important;
          color: #F1F5F9 !important;
          border-color: rgba(108,99,255,0.2) !important;
        }
        .leaflet-control-attribution {
          background: rgba(8,12,23,0.9) !important;
          color: #475569 !important;
        }
        .leaflet-control-attribution a { color: #6C63FF !important; }
      `}</style>
        </div>
    );
}
