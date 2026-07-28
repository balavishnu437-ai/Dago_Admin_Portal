'use client';

import React, { useEffect, useRef } from 'react';
import type { Order } from './orderData';

interface LeafletMapProps {
    order: Order;
}

// Coordinate mappings for major cities in orderData
const CITY_COORDINATES: Record<string, [number, number]> = {
    mumbai: [19.0760, 72.8777],
    bangalore: [12.9716, 77.5946],
    hyderabad: [17.3850, 78.4867],
    chennai: [13.0827, 80.2707],
    pune: [18.5204, 73.8567],
    delhi: [28.6139, 77.2090],
};

export default function LeafletMap({ order }: LeafletMapProps) {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<any>(null);

    useEffect(() => {
        // Only run on the client side
        if (typeof window === 'undefined' || !mapContainerRef.current) return;

        // Dynamic import of Leaflet to avoid SSR errors
        import('leaflet').then((L) => {
            // @ts-ignore
            import('leaflet/dist/leaflet.css');

            // Find city coordinates or fallback to Bangalore
            const city = order.vendorCity?.toLowerCase() || 'bangalore';
            const centerCoords = CITY_COORDINATES[city] || CITY_COORDINATES.bangalore;

            // Generate offset coordinates so markers are distinct and make sense relative to each other
            const vendorCoords: [number, number] = [centerCoords[0] + 0.003, centerCoords[1] - 0.005];
            const riderCoords: [number, number] = [centerCoords[0] - 0.001, centerCoords[1] + 0.001];
            const customerCoords: [number, number] = [centerCoords[0] - 0.004, centerCoords[1] + 0.007];

            // Initialize map if not already done
            if (!mapInstanceRef.current) {
                mapInstanceRef.current = L.map(mapContainerRef.current, {
                    zoomControl: false,
                }).setView(centerCoords, 14);

                // Zoom control at bottom right
                L.control.zoom({
                    position: 'bottomright'
                }).addTo(mapInstanceRef.current);

                // Add CartoDB Dark Matter tile layer to match dark glass theme
                L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
                    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
                    maxZoom: 20
                }).addTo(mapInstanceRef.current);
            }

            const map = mapInstanceRef.current;

            // Clean up any existing layers/markers from previous renders
            map.eachLayer((layer: any) => {
                if (layer instanceof L.Marker || layer instanceof L.Polyline) {
                    map.removeLayer(layer);
                }
            });

            // Helper to create beautiful custom HTML pins
            const createCustomMarker = (color: string, label: string) => {
                return L.divIcon({
                    className: 'custom-leaflet-marker',
                    html: `
                        <div style="display: flex; flex-direction: column; align-items: center; cursor: pointer;">
                            <div style="
                                width: 32px;
                                height: 32px;
                                background: ${color};
                                border: 2px solid white;
                                border-radius: 50%;
                                box-shadow: 0 4px 10px rgba(0,0,0,0.5);
                                display: flex;
                                align-items: center;
                                justify-content: center;
                            ">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                                    <circle cx="12" cy="10" r="3"></circle>
                                </svg>
                            </div>
                            <div style="
                                margin-top: 4px;
                                background: rgba(15,15,22,0.95);
                                color: white;
                                border: 1px solid rgba(255,255,255,0.12);
                                padding: 2px 6px;
                                border-radius: 4px;
                                font-size: 9px;
                                font-weight: 600;
                                white-space: nowrap;
                                box-shadow: 0 2px 5px rgba(0,0,0,0.3);
                            ">
                                ${label}
                            </div>
                        </div>
                    `,
                    iconSize: [36, 52],
                    iconAnchor: [18, 42],
                });
            };

            const createRiderMarker = (label: string) => {
                return L.divIcon({
                    className: 'custom-leaflet-marker',
                    html: `
                        <div style="display: flex; flex-direction: column; align-items: center; cursor: pointer;">
                            <div style="
                                width: 36px;
                                height: 36px;
                                background: linear-gradient(135deg, #FF6B00, #FF8C00);
                                border: 2px solid white;
                                border-radius: 50%;
                                box-shadow: 0 4px 12px rgba(255,107,0,0.5);
                                display: flex;
                                align-items: center;
                                justify-content: center;
                            ">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                    <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
                                </svg>
                            </div>
                            <div style="
                                margin-top: 4px;
                                background: rgba(15,15,22,0.95);
                                color: #FF6B00;
                                border: 1px solid rgba(255,107,0,0.3);
                                padding: 2px 6px;
                                border-radius: 4px;
                                font-size: 9px;
                                font-weight: 600;
                                white-space: nowrap;
                                box-shadow: 0 2px 5px rgba(0,0,0,0.3);
                            ">
                                ${label}
                            </div>
                        </div>
                    `,
                    iconSize: [40, 56],
                    iconAnchor: [20, 46],
                });
            };

            // Add Vendor Marker (Blue)
            L.marker(vendorCoords, {
                icon: createCustomMarker('#3B82F6', order.vendor),
            }).addTo(map);

            // Add Customer Marker (Green)
            L.marker(customerCoords, {
                icon: createCustomMarker('#10B981', order.customer),
            }).addTo(map);

            const activeCoords: [number, number][] = [vendorCoords];

            // Add Rider Marker (Orange/Gradient) if assigned
            if (order.rider !== 'Unassigned') {
                L.marker(riderCoords, {
                    icon: createRiderMarker(order.rider),
                }).addTo(map);
                activeCoords.push(riderCoords);
            }

            activeCoords.push(customerCoords);

            // Draw route lines connecting Vendor -> (Rider) -> Customer
            L.polyline(activeCoords, {
                color: '#FF6B00',
                weight: 3,
                opacity: 0.8,
                dashArray: '8, 6',
            }).addTo(map);

            // Adjust map view bounds to encompass all markers
            const bounds = L.latLngBounds(activeCoords);
            map.fitBounds(bounds, { padding: [40, 40] });
        });
    }, [order]);

    return (
        <div
            ref={mapContainerRef}
            style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
        />
    );
}
