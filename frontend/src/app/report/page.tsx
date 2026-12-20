'use client';

import { useState } from 'react';
import { ReportFormFields, ReportFormState } from '@/components/ReportFormFields';
import { ReportSuccessCard } from '@/components/ReportSuccessCard';
import { apiFetch } from '@/lib/api';
import { ServiceRequestItem } from '@/lib/types';

const INITIAL_FORM: ReportFormState = {
  title: '',
  description: '',
  category: 'ROADS',
  severity: 'MEDIUM',
  latitude: 37.7775,
  longitude: -122.4145,
  address: '',
  photoUrl: '',
  reporterName: '',
  reporterEmail: '',
};

export default function ReportIssuePage() {
  const [form, setForm] = useState<ReportFormState>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<ServiceRequestItem | null>(null);

  function updateField<K extends keyof ReportFormState>(key: K, val: ReportFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const result = await apiFetch<ServiceRequestItem>('/requests/public', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          photoUrl: form.photoUrl.trim() ? form.photoUrl.trim() : undefined,
        }),
      });
      setCreated(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  }

  if (created) {
    return (
      <ReportSuccessCard
        created={created}
        onReset={() => {
          setCreated(null);
          setForm(INITIAL_FORM);
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Report a Municipal Issue</h1>
        <p className="mt-1 text-sm text-slate-600">
          Submit a geotagged service request. Spatial routing assigns your case to the right department and municipal ward automatically.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <ReportFormFields form={form} onUpdate={updateField} />

        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 px-4 py-2 text-sm text-rose-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
        >
          {submitting ? 'Submitting & Routing…' : 'Submit Public Service Request'}
        </button>
      </form>
    </div>
  );
}
