'use client';

import { MapPicker } from './MapPicker';
import { RequestCategory, RequestSeverity } from '@/lib/types';

export interface ReportFormState {
  title: string;
  description: string;
  category: RequestCategory;
  severity: RequestSeverity;
  latitude: number;
  longitude: number;
  address: string;
  photoUrl: string;
  reporterName: string;
  reporterEmail: string;
}

export function ReportFormFields({
  form,
  onUpdate,
}: {
  form: ReportFormState;
  onUpdate: <K extends keyof ReportFormState>(key: K, val: ReportFormState[K]) => void;
}) {
  return (
    <>
      <div>
        <label htmlFor="req-title" className="block text-sm font-medium text-slate-700">Issue Summary</label>
        <input
          id="req-title"
          required
          minLength={5}
          value={form.title}
          onChange={(e) => onUpdate('title', e.target.value)}
          placeholder="e.g., Collapsed stormwater grate on Oak & 4th"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="req-category" className="block text-sm font-medium text-slate-700">Category</label>
          <select
            id="req-category"
            value={form.category}
            onChange={(e) => onUpdate('category', e.target.value as RequestCategory)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="ROADS">Roads & Transportation</option>
            <option value="WATER">Water & Sanitation</option>
            <option value="LIGHTING">Street Lighting & Power</option>
            <option value="WASTE">Waste & Street Cleaning</option>
            <option value="PARKS">Parks & Urban Forestry</option>
          </select>
        </div>
        <div>
          <label htmlFor="req-severity" className="block text-sm font-medium text-slate-700">Urgency / Severity</label>
          <select
            id="req-severity"
            value={form.severity}
            onChange={(e) => onUpdate('severity', e.target.value as RequestSeverity)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="LOW">Low (Routine)</option>
            <option value="MEDIUM">Medium (Standard)</option>
            <option value="HIGH">High (Safety Hazard)</option>
            <option value="CRITICAL">Critical (Emergency)</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="req-desc" className="block text-sm font-medium text-slate-700">Detailed Description</label>
        <textarea
          id="req-desc"
          required
          minLength={10}
          rows={3}
          value={form.description}
          onChange={(e) => onUpdate('description', e.target.value)}
          placeholder="Describe exact location details, hazard size, or affected infrastructure..."
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <MapPicker
        latitude={form.latitude}
        longitude={form.longitude}
        onChange={(lat, lng) => {
          onUpdate('latitude', lat);
          onUpdate('longitude', lng);
        }}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="req-lat" className="block text-xs font-medium text-slate-600">Latitude</label>
          <input
            id="req-lat"
            type="number"
            step="any"
            required
            value={form.latitude}
            onChange={(e) => onUpdate('latitude', Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="req-lng" className="block text-xs font-medium text-slate-600">Longitude</label>
          <input
            id="req-lng"
            type="number"
            step="any"
            required
            value={form.longitude}
            onChange={(e) => onUpdate('longitude', Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="req-address" className="block text-xs font-medium text-slate-600">Street Address</label>
          <input
            id="req-address"
            required
            minLength={4}
            value={form.address}
            onChange={(e) => onUpdate('address', e.target.value)}
            placeholder="1180 Market St"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="req-name" className="block text-sm font-medium text-slate-700">Your Name</label>
          <input
            id="req-name"
            required
            minLength={2}
            value={form.reporterName}
            onChange={(e) => onUpdate('reporterName', e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="req-email" className="block text-sm font-medium text-slate-700">Email (for updates)</label>
          <input
            id="req-email"
            type="email"
            required
            value={form.reporterEmail}
            onChange={(e) => onUpdate('reporterEmail', e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="req-photo" className="block text-sm font-medium text-slate-700">Photo URL (optional)</label>
          <input
            id="req-photo"
            type="url"
            value={form.photoUrl}
            onChange={(e) => onUpdate('photoUrl', e.target.value)}
            placeholder="https://..."
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>
    </>
  );
}
