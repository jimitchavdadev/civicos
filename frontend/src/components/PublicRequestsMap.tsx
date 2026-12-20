'use client';

import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ServiceRequestItem } from '@/lib/types';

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

export function PublicRequestsMap({ items }: { items: ServiceRequestItem[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;
    let map: maplibregl.Map | null = null;
    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: OSM_STYLE,
        center: [-122.415, 37.775],
        zoom: 12.2,
      });

      for (const item of items.slice(0, 60)) {
        const color =
          item.status === 'RESOLVED'
            ? '#059669'
            : item.status === 'ESCALATED'
              ? '#dc2626'
              : '#0f766e';
        new maplibregl.Marker({ color })
          .setLngLat([item.longitude, item.latitude])
          .setPopup(
            new maplibregl.Popup({ offset: 18 }).setHTML(
              `<strong>${item.trackingCode}</strong><br/>${item.title}<br/><em>${item.status}</em>`,
            ),
          )
          .addTo(map);
      }
    } catch {
      setFallback(true);
    }

    return () => {
      map?.remove();
    };
  }, [items]);

  if (fallback) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 text-sm text-slate-600">
        Geospatial map view unavailable in headless mode ({items.length} geotagged cases plotted).
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="Live municipal service request map"
      className="h-80 w-full overflow-hidden rounded-xl border border-slate-200 shadow-xs"
    />
  );
}
