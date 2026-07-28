'use client';

import React, { useEffect, useState } from 'react';
import { Layers, RotateCcw, Trash2, MapPin, Check } from 'lucide-react';

export interface PolygonPoint {
  lat: number;
  lng: number;
}

interface DeliveryZoneMapDrawerProps {
  initialCenter?: { lat: number; lng: number };
  boundaryType: 'RADIUS' | 'POLYGON' | 'LOCALITIES' | 'PINCODES';
  radiusKm: number;
  polygonPoints: PolygonPoint[];
  onChangeRadius: (r: number) => void;
  onChangePolygonPoints: (pts: PolygonPoint[]) => void;
}

export default function DeliveryZoneMapDrawer({
  initialCenter = { lat: 10.3624, lng: 77.9781 }, // Dindigul default
  boundaryType,
  radiusKm,
  polygonPoints,
  onChangeRadius,
  onChangePolygonPoints,
}: DeliveryZoneMapDrawerProps) {
  const [mapLoaded, setMapLoaded] = useState(false);
  const [tempPoints, setTempPoints] = useState<PolygonPoint[]>(polygonPoints || []);

  useEffect(() => {
    setMapLoaded(true);
  }, []);

  const handleAddSamplePoint = () => {
    const last = tempPoints.length > 0 ? tempPoints[tempPoints.length - 1] : initialCenter;
    const offsetLat = (Math.random() - 0.5) * 0.02;
    const offsetLng = (Math.random() - 0.5) * 0.02;
    const newPt = {
      lat: Math.round((last.lat + offsetLat) * 10000) / 10000,
      lng: Math.round((last.lng + offsetLng) * 10000) / 10000,
    };
    const updated = [...tempPoints, newPt];
    setTempPoints(updated);
    onChangePolygonPoints(updated);
  };

  const handleClearPoints = () => {
    setTempPoints([]);
    onChangePolygonPoints([]);
  };

  const handleUndoPoint = () => {
    if (tempPoints.length === 0) return;
    const updated = tempPoints.slice(0, -1);
    setTempPoints(updated);
    onChangePolygonPoints(updated);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-slate-800/80 p-3 rounded-xl border border-slate-700/80">
        <div className="flex items-center gap-2 text-sm text-slate-200">
          <Layers size={16} className="text-orange-400" />
          <span className="font-semibold">
            {boundaryType === 'POLYGON' ? 'Interactive Polygon Map Drawer' : 'Radius Distance Boundary'}
          </span>
        </div>

        {boundaryType === 'POLYGON' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddSamplePoint}
              className="px-2.5 py-1 rounded-lg bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 text-xs font-semibold border border-orange-500/40 flex items-center gap-1"
            >
              + Add Map Vertex
            </button>
            <button
              type="button"
              onClick={handleUndoPoint}
              disabled={tempPoints.length === 0}
              className="p-1 rounded-lg bg-slate-700 text-slate-300 disabled:opacity-40"
              title="Undo last point"
            >
              <RotateCcw size={14} />
            </button>
            <button
              type="button"
              onClick={handleClearPoints}
              disabled={tempPoints.length === 0}
              className="p-1 rounded-lg bg-rose-500/20 text-rose-400 disabled:opacity-40"
              title="Clear all points"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      {boundaryType === 'RADIUS' ? (
        <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700 space-y-3">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-300 font-medium">Delivery Radius (Km):</span>
            <span className="text-orange-400 font-bold text-base">{radiusKm} km</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="25"
            step="0.5"
            value={radiusKm}
            onChange={(e) => onChangeRadius(parseFloat(e.target.value))}
            className="w-full accent-orange-500 cursor-pointer"
          />
          <div className="flex justify-between text-xs text-slate-500">
            <span>0.5 km</span>
            <span>10 km</span>
            <span>25 km</span>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-medium text-slate-400">Polygon Vertices Count:</span>
            <span className="text-xs font-bold text-orange-400">{tempPoints.length} points</span>
          </div>

          <div className="max-h-36 overflow-y-auto space-y-1.5 scrollbar-thin">
            {tempPoints.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">
                No polygon boundary points added yet. Click &quot;+ Add Map Vertex&quot; to draw boundary.
              </p>
            ) : (
              tempPoints.map((pt, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800"
                >
                  <span className="text-slate-400 font-mono">Point {idx + 1}:</span>
                  <span className="text-slate-200 font-mono">
                    ({pt.lat}, {pt.lng})
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
