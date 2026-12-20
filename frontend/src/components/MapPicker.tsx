'use client';

import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

interface MapPickerProps {
  latitude: number;
  longitude: number;
  onChange: (lat: number, lng: number) => void;
}

const OSM_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
};

export function MapPicker({ latitude, longitude, onChange }: MapPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;
    let map: maplibregl.Map | null = null;
    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: OSM_STYLE,
        center: [longitude, latitude],
        zoom: 13,
      });
      const marker = new maplibregl.Marker({ color: '#0f766e', draggable: true })
        .setLngLat([longitude, latitude])
        .addTo(map);
      markerRef.current = marker;

      marker.on('dragend', () => {
        const pos = marker.getLngLat();
        onChange(Number(pos.lat.toFixed(5)), Number(pos.lng.toFixed(5)));
      });
      map.on('click', (e) => {
        marker.setLngLat(e.lngLat);
        onChange(Number(e.lngLat.lat.toFixed(5)), Number(e.lngLat.lng.toFixed(5)));
      });
    } catch {
      setMapError(true);
    }

    return () => {
      map?.remove();
    };
  }, []);

  useEffect(() => {
    markerRef.current?.setLngLat([longitude, latitude]);
  }, [latitude, longitude]);

  if (mapError) {
    return (
      <div className="rounded-lg border border-slate-300 bg-slate-100 p-4 text-xs text-slate-600">
        Interactive map renderer unavailable in this browser context; enter coordinates directly below.
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div
        ref={containerRef}
        aria-label="Geotagged location picker map"
        className="h-64 w-full overflow-hidden rounded-lg border border-slate-300"
      />
      <p className="text-xs text-slate-500">
        Click anywhere on the map or drag the pin to geotag the exact incident location.
      </p>
    </div>
  );
}
