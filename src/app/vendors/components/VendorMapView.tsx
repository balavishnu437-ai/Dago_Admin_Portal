'use client';

import React, { useEffect, useRef } from 'react';

interface VendorMapItem {
    id: string;
    rawDbId?: string;
    name: string;
    owner: string;
    city: string;
    status: string;
    category: string;
    rating: number;
    cuisineType?: string;
    latitude?: number;
    longitude?: number;
    totalOrders: number;
    isOpen: boolean;
}

interface VendorMapViewProps {
    vendors: VendorMapItem[];
    centerLat: number;
    centerLng: number;
    radiusKm: number;
    onVendorClick?: (vendor: VendorMapItem) => void;
}

// Haversine formula to compute distance in km between two lat/lng points
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const STATUS_MARKER_COLORS: Record<string, { fill: string; glow: string; border: string }> = {
    approved: { fill: '#10B981', glow: 'rgba(16,185,129,0.5)', border: '#059669' },
    pending: { fill: '#F59E0B', glow: 'rgba(245,158,11,0.5)', border: '#D97706' },
    rejected: { fill: '#EF4444', glow: 'rgba(239,68,68,0.5)', border: '#DC2626' },
    suspended: { fill: '#64748B', glow: 'rgba(100,116,139,0.4)', border: '#475569' },
};

export default function VendorMapView({
    vendors,
    centerLat,
    centerLng,
    radiusKm,
    onVendorClick,
}: VendorMapViewProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<any>(null);
    const circleRef = useRef<any>(null);
    const centerMarkerRef = useRef<any>(null);
    const markersRef = useRef<any[]>([]);
    const initializedRef = useRef(false);

    // Initialize the map once
    useEffect(() => {
        if (typeof window === 'undefined' || !containerRef.current) return;

        import('leaflet').then((L) => {
            // @ts-ignore
            import('leaflet/dist/leaflet.css');

            if (initializedRef.current && mapRef.current) return;
            initializedRef.current = true;

            const map = L.map(containerRef.current!, {
                zoomControl: false,
                attributionControl: true,
            }).setView([centerLat, centerLng], 12);

            L.control.zoom({ position: 'bottomright' }).addTo(map);

            // CartoDB Dark tiles — consistent with LeafletMap.tsx style
            L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
                maxZoom: 19,
            }).addTo(map);

            mapRef.current = map;
        });

        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
                initializedRef.current = false;
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Update center, radius circle and markers when props change
    useEffect(() => {
        if (!mapRef.current) {
            // Map not yet initialized — retry after a tick
            const t = setTimeout(() => {
                updateMapLayers();
            }, 300);
            return () => clearTimeout(t);
        }
        updateMapLayers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [centerLat, centerLng, radiusKm, vendors]);

    function updateMapLayers() {
        import('leaflet').then((L) => {
            const map = mapRef.current;
            if (!map) return;

            // Fly to new center
            map.flyTo([centerLat, centerLng], 12, { duration: 1.2 });

            // Remove old circle and center marker
            if (circleRef.current) {
                map.removeLayer(circleRef.current);
                circleRef.current = null;
            }
            if (centerMarkerRef.current) {
                map.removeLayer(centerMarkerRef.current);
                centerMarkerRef.current = null;
            }

            // Draw radius circle
            circleRef.current = L.circle([centerLat, centerLng], {
                radius: radiusKm * 1000, // meters
                color: '#FF6B00',
                fillColor: 'rgba(255,107,0,0.06)',
                fillOpacity: 1,
                weight: 2,
                dashArray: '6 4',
                opacity: 0.85,
            }).addTo(map);

            // Center pin
            const centerIcon = L.divIcon({
                className: '',
                html: `
                    <div style="position:relative;width:20px;height:20px;display:flex;align-items:center;justify-content:center;">
                        <div style="
                            width:14px;height:14px;
                            border-radius:50%;
                            background:rgba(255,107,0,0.25);
                            border:2px solid #FF6B00;
                            box-shadow:0 0 0 6px rgba(255,107,0,0.1);
                            animation:ping 1.5s ease-in-out infinite;
                        "></div>
                    </div>
                `,
                iconSize: [20, 20],
                iconAnchor: [10, 10],
            });
            centerMarkerRef.current = L.marker([centerLat, centerLng], { icon: centerIcon, zIndexOffset: 1000 }).addTo(map);

            // Remove old vendor markers
            markersRef.current.forEach((m) => map.removeLayer(m));
            markersRef.current = [];

            // Plot vendor markers
            vendors.forEach((vendor) => {
                const lat = vendor.latitude;
                const lng = vendor.longitude;

                // Skip vendors with no coordinates
                if (!lat || !lng || (lat === 0 && lng === 0)) return;

                const dist = haversineKm(centerLat, centerLng, lat, lng);
                const inRadius = dist <= radiusKm;
                const sc = STATUS_MARKER_COLORS[vendor.status] || STATUS_MARKER_COLORS.suspended;

                const markerHtml = `
                    <div style="
                        display:flex;flex-direction:column;align-items:center;cursor:pointer;
                        opacity:${inRadius ? '1' : '0.35'};
                        transition:opacity 0.3s;
                    ">
                        <div style="
                            width:34px;height:34px;
                            border-radius:50%;
                            background:${sc.fill};
                            border:2.5px solid ${inRadius ? 'white' : '#555'};
                            box-shadow:0 0 ${inRadius ? '10px' : '4px'} ${sc.glow};
                            display:flex;align-items:center;justify-content:center;
                            transition:all 0.3s;
                        ">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                                <polyline points="9 22 9 12 15 12 15 22"/>
                            </svg>
                        </div>
                        <div style="
                            margin-top:4px;
                            background:rgba(10,10,20,0.95);
                            color:${inRadius ? 'white' : '#888'};
                            border:1px solid ${inRadius ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.06)'};
                            padding:2px 7px;
                            border-radius:5px;
                            font-size:9px;
                            font-weight:700;
                            white-space:nowrap;
                            max-width:90px;
                            overflow:hidden;
                            text-overflow:ellipsis;
                            box-shadow:0 2px 6px rgba(0,0,0,0.4);
                        ">
                            ${vendor.name.length > 14 ? vendor.name.substring(0, 13) + '…' : vendor.name}
                        </div>
                    </div>
                `;

                const icon = L.divIcon({
                    className: '',
                    html: markerHtml,
                    iconSize: [36, 56],
                    iconAnchor: [18, 46],
                });

                const statusLabel = vendor.status.charAt(0).toUpperCase() + vendor.status.slice(1);
                const distLabel = dist < 1 ? `${Math.round(dist * 1000)}m` : `${dist.toFixed(1)}km`;
                const ratingHtml = vendor.rating > 0 ? `⭐ ${vendor.rating}` : 'No ratings yet';

                const popupContent = `
                    <div style="
                        background:rgba(12,12,20,0.98);
                        border:1px solid rgba(255,255,255,0.12);
                        border-radius:12px;
                        padding:12px 14px;
                        min-width:200px;
                        font-family:system-ui,sans-serif;
                        box-shadow:0 8px 24px rgba(0,0,0,0.6);
                    ">
                        <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
                            <div style="
                                width:32px;height:32px;
                                border-radius:8px;
                                background:linear-gradient(135deg,${sc.fill},${sc.border});
                                display:flex;align-items:center;justify-content:center;
                                flex-shrink:0;
                                font-size:12px;font-weight:800;color:white;
                            ">${vendor.name.substring(0, 2).toUpperCase()}</div>
                            <div>
                                <p style="margin:0;font-size:12px;font-weight:700;color:white;line-height:1.2;">${vendor.name}</p>
                                <p style="margin:0;font-size:10px;color:#94A3B8;">${vendor.cuisineType || vendor.category}</p>
                            </div>
                        </div>
                        <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;">
                            <span style="font-size:9px;font-weight:700;padding:2px 8px;border-radius:20px;background:${sc.fill}22;color:${sc.fill};border:1px solid ${sc.fill}44;">${statusLabel}</span>
                            <span style="font-size:9px;font-weight:700;padding:2px 8px;border-radius:20px;background:rgba(255,107,0,0.12);color:#FF6B00;border:1px solid rgba(255,107,0,0.25);">${distLabel} away</span>
                            ${inRadius ? '<span style="font-size:9px;font-weight:700;padding:2px 8px;border-radius:20px;background:rgba(16,185,129,0.12);color:#10B981;border:1px solid rgba(16,185,129,0.25);">In Zone</span>' : '<span style="font-size:9px;font-weight:700;padding:2px 8px;border-radius:20px;background:rgba(100,116,139,0.12);color:#64748B;border:1px solid rgba(100,116,139,0.2);">Outside Zone</span>'}
                        </div>
                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                            <div style="background:rgba(255,255,255,0.04);border-radius:8px;padding:6px 8px;">
                                <p style="margin:0;font-size:9px;color:#64748B;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;">Rating</p>
                                <p style="margin:2px 0 0;font-size:11px;color:white;font-weight:700;">${ratingHtml}</p>
                            </div>
                            <div style="background:rgba(255,255,255,0.04);border-radius:8px;padding:6px 8px;">
                                <p style="margin:0;font-size:9px;color:#64748B;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;">Orders</p>
                                <p style="margin:2px 0 0;font-size:11px;color:white;font-weight:700;">${vendor.totalOrders.toLocaleString()}</p>
                            </div>
                        </div>
                        <div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.06);">
                            <p style="margin:0;font-size:9px;color:#64748B;">
                                📍 ${vendor.city} · ${vendor.isOpen ? '<span style="color:#10B981;">● Open Now</span>' : '<span style="color:#64748B;">● Closed</span>'}
                            </p>
                        </div>
                    </div>
                `;

                const marker = L.marker([lat, lng], { icon });
                marker.bindPopup(popupContent, {
                    maxWidth: 240,
                    className: 'vendor-map-popup',
                    closeButton: true,
                });
                marker.on('click', () => {
                    if (onVendorClick) onVendorClick(vendor);
                });
                marker.addTo(map);
                markersRef.current.push(marker);
            });
        });
    }

    return (
        <>
            <style>{`
                .leaflet-popup-content-wrapper {
                    background: transparent !important;
                    border: none !important;
                    box-shadow: none !important;
                    padding: 0 !important;
                    border-radius: 12px !important;
                    overflow: hidden;
                }
                .leaflet-popup-content {
                    margin: 0 !important;
                }
                .leaflet-popup-tip-container {
                    display: none !important;
                }
                .vendor-map-popup .leaflet-popup-close-button {
                    color: #94A3B8 !important;
                    font-size: 16px !important;
                    top: 6px !important;
                    right: 8px !important;
                }
                @keyframes ping {
                    0%, 100% { box-shadow: 0 0 0 4px rgba(255,107,0,0.15), 0 0 0 8px rgba(255,107,0,0.07); }
                    50% { box-shadow: 0 0 0 8px rgba(255,107,0,0.08), 0 0 0 14px rgba(255,107,0,0.03); }
                }
            `}</style>
            <div
                ref={containerRef}
                style={{ width: '100%', height: '100%', position: 'absolute', inset: 0, borderRadius: 'inherit' }}
            />
        </>
    );
}
