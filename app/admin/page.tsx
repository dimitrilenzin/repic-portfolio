'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Project, ProjectCategory, ProjectStatus, CATEGORY_LABELS, STATUS_LABELS, CATEGORY_ICONS, Locale } from '@/types/project';
import projectsData from '@/data/projects.json';

const PASSWORD = 'repic2024'; // In production: use env variable + proper auth

const CATEGORIES: ProjectCategory[] = ['solar', 'biomasse', 'wind', 'wasserkraft', 'ressourceneffizienz', 'sonstige'];
const STATUSES: ProjectStatus[] = ['aktiv', 'abgeschlossen', 'in_planung'];

const STATUS_COLORS: Record<ProjectStatus, string> = {
  aktiv:         'bg-green-100 text-green-800',
  abgeschlossen: 'bg-gray-100 text-gray-700',
  in_planung:    'bg-blue-100 text-blue-800',
};

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [projects, setProjects] = useState<Project[]>(projectsData.projects as Project[]);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<ProjectCategory | ''>('');
  const [filterStatus, setFilterStatus] = useState<ProjectStatus | ''>('');
  const [filterCountry, setFilterCountry] = useState('');
  const [locale] = useState<Locale>('de');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Persist auth in sessionStorage
  useEffect(() => {
    if (sessionStorage.getItem('repic_admin') === 'true') setAuthenticated(true);
  }, []);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (password === PASSWORD) {
      sessionStorage.setItem('repic_admin', 'true');
      setAuthenticated(true);
    } else {
      setError('Falsches Passwort. Bitte erneut versuchen.');
    }
  }

  function handleLogout() {
    sessionStorage.removeItem('repic_admin');
    setAuthenticated(false);
  }

  function handleDelete(id: string) {
    setProjects(prev => prev.filter(p => p.id !== id));
    setDeleteConfirm(null);
  }

  const countries = useMemo(() =>
    [...new Set(projects.map(p => p.country))].sort(), [projects]);

  const filtered = useMemo(() => projects.filter(p => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      p.title[locale].toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.country.toLowerCase().includes(q);
    const matchCat    = !filterCategory || p.category === filterCategory;
    const matchStatus = !filterStatus   || p.status   === filterStatus;
    const matchCountry= !filterCountry  || p.country  === filterCountry;
    return matchSearch && matchCat && matchStatus && matchCountry;
  }), [projects, search, filterCategory, filterStatus, filterCountry, locale]);

  // ---- LOGIN SCREEN ----
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="text-4xl mb-3">⚡</div>
            <h1 className="text-2xl font-bold text-blue-900">repic.ch Admin</h1>
            <p className="text-gray-500 mt-1 text-sm">Bitte melden Sie sich an</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Passwort</label>
              <input
                type="password"
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="••••••••"
                autoFocus
              />
            </div>
            {error && <p className="text-red-600 text-sm">{error}</p>}
            <button
              type="submit"
              className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-lg transition-colors"
            >
              Anmelden
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ---- DASHBOARD ----
  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚡</span>
            <div>
              <span className="font-bold text-blue-900 text-lg">repic.ch</span>
              <span className="ml-2 text-xs text-gray-400 font-medium uppercase tracking-wider">Admin</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-sm text-gray-500 hover:text-blue-700 transition-colors"
            >
              ← Zur Website
            </Link>
            <button
              onClick={handleLogout}
              className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg transition-colors"
            >
              Abmelden
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Projekte gesamt', value: projects.length, color: 'text-blue-700' },
            { label: 'Aktiv',           value: projects.filter(p => p.status === 'aktiv').length,         color: 'text-green-700' },
            { label: 'Abgeschlossen',   value: projects.filter(p => p.status === 'abgeschlossen').length, color: 'text-gray-600' },
            { label: 'In Planung',      value: projects.filter(p => p.status === 'in_planung').length,    color: 'text-indigo-700' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex flex-wrap gap-3 flex-1">
              {/* Search */}
              <input
                type="search"
                placeholder="Suche nach Titel, ID, Land…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full sm:w-56 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {/* Category Filter */}
              <select
                value={filterCategory}
                onChange={e => setFilterCategory(e.target.value as ProjectCategory | '')}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Alle Technologien</option>
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{CATEGORY_ICONS[c]} {CATEGORY_LABELS[c].de}</option>
                ))}
              </select>
              {/* Status Filter */}
              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value as ProjectStatus | '')}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Alle Status</option>
                {STATUSES.map(s => (
                  <option key={s} value={s}>{STATUS_LABELS[s].de}</option>
                ))}
              </select>
              {/* Country Filter */}
              <select
                value={filterCountry}
                onChange={e => setFilterCountry(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Alle Länder</option>
                {countries.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <Link
              href="/admin/projekte/neu"
              className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors whitespace-nowrap"
            >
              + Neues Projekt
            </Link>
          </div>
          <div className="mt-2 text-xs text-gray-400">
            {filtered.length} von {projects.length} Projekten
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 w-24">ID</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Titel (DE)</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 w-20">Land</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 w-40">Technologie</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 w-32">Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 w-16">Jahr</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600 w-32">Aktionen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-gray-400">
                      Keine Projekte gefunden.
                    </td>
                  </tr>
                ) : filtered.map(project => (
                  <tr key={project.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{project.id}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900 leading-tight">{project.title.de}</div>
                      <div className="text-xs text-gray-400 mt-0.5">{project.shortDescription.de.slice(0, 60)}…</div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-700">{project.country}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1.5 text-xs">
                        <span>{CATEGORY_ICONS[project.category]}</span>
                        <span className="text-gray-600">{CATEGORY_LABELS[project.category].de}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_COLORS[project.status]}`}>
                        {STATUS_LABELS[project.status].de}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{project.year}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/projekte/${project.slug}`}
                          className="text-xs text-gray-400 hover:text-blue-600 transition-colors"
                          title="Ansehen"
                        >
                          👁
                        </Link>
                        <Link
                          href={`/admin/projekte/${project.id}/bearbeiten`}
                          className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 px-2.5 py-1 rounded-md transition-colors"
                        >
                          Bearbeiten
                        </Link>
                        {deleteConfirm === project.id ? (
                          <div className="flex gap-1">
                            <button
                              onClick={() => handleDelete(project.id)}
                              className="text-xs bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded-md transition-colors"
                            >
                              Ja
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(null)}
                              className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-2 py-1 rounded-md transition-colors"
                            >
                              Nein
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirm(project.id)}
                            className="text-xs bg-red-50 hover:bg-red-100 text-red-600 px-2.5 py-1 rounded-md transition-colors"
                          >
                            Löschen
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
}
