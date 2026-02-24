'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Project, ProjectCategory, ProjectStatus, CATEGORY_LABELS, CATEGORY_ICONS } from '@/types/project';

const CATEGORIES: ProjectCategory[] = ['solar', 'biomasse', 'wind', 'wasserkraft', 'ressourceneffizienz', 'sonstige'];
const STATUSES: ProjectStatus[]     = ['aktiv', 'abgeschlossen', 'in_planung'];
const STATUS_LABELS: Record<ProjectStatus, string> = {
  aktiv: 'Aktiv', abgeschlossen: 'Abgeschlossen', in_planung: 'In Planung',
};

export default function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router  = useRouter();

  const [loading, setLoading]   = useState(true);
  const [project, setProject]   = useState<Project | null>(null);
  const [activeTab, setActiveTab] = useState<'de' | 'en' | 'fr'>('de');
  const [status, setStatus]     = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  // Form state (flat)
  const [form, setForm] = useState({
    slug: '', titleDe: '', titleEn: '', titleFr: '',
    shortDe: '', shortEn: '', shortFr: '',
    longDe: '',  longEn: '',  longFr: '',
    country: '', region: '',
    category: 'solar' as ProjectCategory,
    status: 'aktiv' as ProjectStatus,
    year: '', endYear: '', budget: '', tags: '', image1: '', image2: '',
  });

  useEffect(() => {
    fetch(`/api/projects/${id}`)
      .then(r => r.json())
      .then(({ project: p }: { project: Project }) => {
        setProject(p);
        setForm({
          slug:    p.slug,
          titleDe: p.title.de,        titleEn: p.title.en,        titleFr: p.title.fr,
          shortDe: p.shortDescription.de, shortEn: p.shortDescription.en, shortFr: p.shortDescription.fr,
          longDe:  p.longDescription?.de ?? '', longEn: p.longDescription?.en ?? '', longFr: p.longDescription?.fr ?? '',
          country: p.country, region: p.region ?? '',
          category: p.category, status: p.status,
          year:    String(p.year),
          endYear: p.endYear ? String(p.endYear) : '',
          budget:  p.budget  ? String(p.budget)  : '',
          tags:    (p.tags ?? []).join(', '),
          image1:  (p.images ?? [])[0] ?? p.imageUrl ?? '',
          image2:  (p.images ?? [])[1] ?? '',
        });
        setLoading(false);
      })
      .catch(() => { setErrorMsg('Projekt nicht gefunden'); setLoading(false); });
  }, [id]);

  const set = (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(prev => ({ ...prev, [key]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('saving');
    setErrorMsg('');

    const payload = {
      slug:    form.slug,
      title:   { de: form.titleDe, en: form.titleEn, fr: form.titleFr },
      shortDescription: { de: form.shortDe, en: form.shortEn, fr: form.shortFr },
      longDescription:  form.longDe ? { de: form.longDe, en: form.longEn, fr: form.longFr } : undefined,
      country:  form.country.toUpperCase(),
      region:   form.region,
      category: form.category,
      status:   form.status,
      year:     form.year,
      endYear:  form.endYear || undefined,
      budget:   form.budget  || undefined,
      tags:     form.tags,
      image1: form.image1 || undefined,
      image2: form.image2 || undefined,
    };

    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) { setErrorMsg(data.error ?? 'Fehler'); setStatus('error'); return; }
      setStatus('success');
      setTimeout(() => router.push('/admin'), 1500);
    } catch {
      setErrorMsg('Netzwerkfehler');
      setStatus('error');
    }
  }

  const inputClass = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1";
  const isSaving   = status === 'saving';

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-gray-400 text-sm">⏳ Lade Projekt…</div>
    </div>
  );

  if (!project) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-red-500">{errorMsg || 'Projekt nicht gefunden'}</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="text-gray-400 hover:text-blue-700 transition-colors">← Zurück</Link>
            <span className="text-gray-300">|</span>
            <h1 className="font-bold text-blue-900">Bearbeiten: <span className="font-mono text-sm text-gray-500">{id}</span></h1>
          </div>
          {status === 'success' && (
            <span className="text-green-700 bg-green-50 border border-green-200 text-sm px-3 py-1 rounded-full">
              ✓ Gespeichert
            </span>
          )}
        </div>
      </header>

      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto px-4 py-8 space-y-6">

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Inhalte (dreisprachig)</h2>
          <div className="flex gap-1 mb-5 bg-gray-100 rounded-lg p-1 w-fit">
            {(['de', 'en', 'fr'] as const).map(lang => (
              <button key={lang} type="button" onClick={() => setActiveTab(lang)}
                className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-colors ${
                  activeTab === lang ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}>
                {lang.toUpperCase()}
              </button>
            ))}
          </div>

          {activeTab === 'de' && (
            <div className="space-y-4">
              <div><label className={labelClass}>Titel (DE)</label>
                <input required disabled={isSaving} type="text" value={form.titleDe} onChange={set('titleDe')} className={inputClass} /></div>
              <div><label className={labelClass}>Kurzbeschreibung (DE)</label>
                <textarea required disabled={isSaving} value={form.shortDe} onChange={set('shortDe')} rows={2} className={inputClass} /></div>
              <div><label className={labelClass}>Langbeschreibung (DE)</label>
                <textarea disabled={isSaving} value={form.longDe} onChange={set('longDe')} rows={4} className={inputClass} /></div>
            </div>
          )}
          {activeTab === 'en' && (
            <div className="space-y-4">
              <div><label className={labelClass}>Title (EN)</label>
                <input required disabled={isSaving} type="text" value={form.titleEn} onChange={set('titleEn')} className={inputClass} /></div>
              <div><label className={labelClass}>Short Description (EN)</label>
                <textarea required disabled={isSaving} value={form.shortEn} onChange={set('shortEn')} rows={2} className={inputClass} /></div>
              <div><label className={labelClass}>Long Description (EN)</label>
                <textarea disabled={isSaving} value={form.longEn} onChange={set('longEn')} rows={4} className={inputClass} /></div>
            </div>
          )}
          {activeTab === 'fr' && (
            <div className="space-y-4">
              <div><label className={labelClass}>Titre (FR)</label>
                <input required disabled={isSaving} type="text" value={form.titleFr} onChange={set('titleFr')} className={inputClass} /></div>
              <div><label className={labelClass}>Brève description (FR)</label>
                <textarea required disabled={isSaving} value={form.shortFr} onChange={set('shortFr')} rows={2} className={inputClass} /></div>
              <div><label className={labelClass}>Description longue (FR)</label>
                <textarea disabled={isSaving} value={form.longFr} onChange={set('longFr')} rows={4} className={inputClass} /></div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Projektdetails</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div><label className={labelClass}>Land *</label>
              <input required disabled={isSaving} type="text" value={form.country} onChange={set('country')} maxLength={2} className={inputClass} /></div>
            <div><label className={labelClass}>Region</label>
              <input disabled={isSaving} type="text" value={form.region} onChange={set('region')} className={inputClass} /></div>
            <div><label className={labelClass}>Technologie *</label>
              <select required disabled={isSaving} value={form.category} onChange={set('category')} className={inputClass}>
                {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_ICONS[c]} {CATEGORY_LABELS[c].de}</option>)}
              </select></div>
            <div><label className={labelClass}>Status *</label>
              <select required disabled={isSaving} value={form.status} onChange={set('status')} className={inputClass}>
                {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select></div>
            <div><label className={labelClass}>Startjahr *</label>
              <input required disabled={isSaving} type="number" value={form.year} onChange={set('year')} min="1990" max="2035" className={inputClass} /></div>
            <div><label className={labelClass}>Endjahr</label>
              <input disabled={isSaving} type="number" value={form.endYear} onChange={set('endYear')} className={inputClass} /></div>
            <div><label className={labelClass}>Budget (CHF)</label>
              <input disabled={isSaving} type="number" value={form.budget} onChange={set('budget')} className={inputClass} /></div>
            <div className="sm:col-span-2"><label className={labelClass}>Tags (kommagetrennt)</label>
              <input disabled={isSaving} type="text" value={form.tags} onChange={set('tags')} className={inputClass} /></div>
            <div className="sm:col-span-3"><label className={labelClass}>Slug</label>
              <input disabled={isSaving} type="text" value={form.slug} onChange={set('slug')} className={inputClass} /></div>
            <div className="sm:col-span-3">
              <label className={labelClass}>Bilder (max. 2 URLs)</label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <input disabled={isSaving} type="text" value={form.image1} onChange={set('image1')}
                    placeholder="Bild 1 – /images/prj-xxx-a.jpg" className={inputClass} />
                  {form.image1 && (
                    <img src={form.image1} alt="Vorschau 1"
                      className="mt-2 h-24 w-full object-cover rounded-lg border border-gray-200"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  )}
                </div>
                <div>
                  <input disabled={isSaving} type="text" value={form.image2} onChange={set('image2')}
                    placeholder="Bild 2 – /images/prj-xxx-b.jpg" className={inputClass} />
                  {form.image2 && (
                    <img src={form.image2} alt="Vorschau 2"
                      className="mt-2 h-24 w-full object-cover rounded-lg border border-gray-200"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {status === 'error' && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-4 text-sm">
            <strong>Fehler:</strong> {errorMsg}
          </div>
        )}

        <div className="flex gap-3 justify-end pb-8">
          <Link href="/admin" className="px-5 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors">
            Abbrechen
          </Link>
          <button type="submit" disabled={isSaving}
            className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white font-semibold rounded-lg text-sm transition-colors flex items-center gap-2"
          >
            {isSaving ? <><span className="animate-spin">⏳</span> Speichert…</> : '✓ Änderungen speichern'}
          </button>
        </div>
      </form>
    </div>
  );
}
