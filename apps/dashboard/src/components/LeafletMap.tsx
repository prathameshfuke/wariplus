'use client';

import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { ZoneState } from '../lib/api';
import zoneGeometry from '../data/zoneGeometry.json';

interface GeometryEntry {
  lat: number;
  lng: number;
  landmark: string;
  detail: string;
}

const geometry = zoneGeometry as Record<string, GeometryEntry>;

interface LeafletMapProps {
  zones: ZoneState[];
  allZones: ZoneState[];
  selectedZone: ZoneState | null;
  onSelectZone: (zone: ZoneState) => void;
}

// Ember Atelier status colors (kept in sync with tailwind-preset.js tokens)
const STATUS_COLORS: Record<'SAFE' | 'WARNING' | 'DANGER', string> = {
  SAFE: '#7C9A88', // sage
  WARNING: '#C94C24', // burnt (on apricot wash)
  DANGER: '#B3452C', // rust
};

function buildDivIcon(zone: ZoneState, isSelected: boolean) {
  const status = (zone.predictedStatus || zone.status) as 'SAFE' | 'WARNING' | 'DANGER';
  const color = STATUS_COLORS[status] || STATUS_COLORS.SAFE;
  const size = isSelected ? 34 : 26;
  const ring = isSelected ? '3px solid #1D252C' : '2px solid #FFFDFC';

  return L.divIcon({
    className: 'wariplus-zone-marker',
    html: `
      <div style="
        width:${size}px;height:${size}px;
        border-radius:9999px;
        background:${color};
        border:${ring};
        box-shadow:0 4px 10px rgba(37,28,22,0.25);
        display:flex;align-items:center;justify-content:center;
        color:#FFFDFC;font-family:'DM Mono','IBM Plex Mono',monospace;
        font-weight:700;font-size:${isSelected ? '13px' : '11px'};
      ">${zone.code}</div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

export const LeafletMap: React.FC<LeafletMapProps> = ({ zones, allZones, selectedZone, onSelectZone }) => {
  // Route order polyline uses the full (unfiltered) zone list so the corridor line never breaks
  const routeLine: [number, number][] = useMemo(() => {
    return allZones
      .map(z => geometry[z.code])
      .filter(Boolean)
      .map(g => [g.lat, g.lng] as [number, number]);
  }, [allZones]);

  const center: [number, number] = routeLine.length > 0
    ? routeLine[Math.floor(routeLine.length / 2)]
    : [18.2, 74.5];

  return (
    <MapContainer
      center={center}
      zoom={8}
      scrollWheelZoom={true}
      style={{ height: '420px', width: '100%', borderRadius: '8px' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {routeLine.length > 1 && (
        <Polyline
          positions={routeLine}
          pathOptions={{ color: '#F26A2E', weight: 4, opacity: 0.75, dashArray: '6 4' }}
        />
      )}

      {zones.map(zone => {
        const g = geometry[zone.code];
        if (!g) return null;
        const isSelected = selectedZone?.zoneId === zone.zoneId;

        return (
          <Marker
            key={zone.zoneId}
            position={[g.lat, g.lng]}
            icon={buildDivIcon(zone, isSelected)}
            eventHandlers={{ click: () => onSelectZone(zone) }}
          >
            <Popup>
              <div style={{ fontFamily: 'Manrope, sans-serif', fontSize: '12px' }}>
                <strong>{zone.code} — {zone.name}</strong>
                <div>{g.landmark}</div>
                <div style={{ color: '#8C8983' }}>{g.detail}</div>
                <div style={{ marginTop: 4 }}>
                  Status: <strong>{zone.status}</strong>
                  {zone.predictedStatus !== zone.status && (
                    <> · 15m forecast: <strong>{zone.predictedStatus}</strong></>
                  )}
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
};

export default LeafletMap;
