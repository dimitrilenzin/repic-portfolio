'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Project, ProjectCategory, CATEGORY_LABELS, CATEGORY_ICONS, STATUS_LABELS } from '@/types/project';
import projectsData from '@/data/projects.json';

const CATEGORIES: ProjectCategory[] = ['solar', 'biomasse', 'wind', 'wasserkraft', 'ressourceneffizienz'];

const STATUS_COLORS: Record<string, string> = {
  aktiv:         'bg-green-100 text-green-700',
  abgeschlossen: 'bg-gray-100 text-gray-600',
  in_planung:    'bg-blue-100 text-blue-700',
};

const STATUS_DOT: Record<string, string> = {
  aktiv:         'bg-green-500',
  abgeschlossen: 'bg-gray-400',
  in_planung:    'bg-blue-500',
};

export default function PortfolioPage() {
  const [activeFilter, setActiveFilter] = useState<ProjectCategory | 'alle'>('alle');
  const [search, setSearch] = useState('');
  const projects = projectsData.projects as Project[];

  const filtered = useMemo(() => projects.filter(p => {
    const matchCat    = activeFilter === 'alle' || p.category === activeFilter;
    const matchSearch = !search || p.title.de.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  }), [activeFilter, search, projects]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-blue-900 text-lg">
            <span>⚡</span> repic<span className="text-green-600">.ch</span>
          </Link>
          <Link href="/admin" className="text-sm text-gray-500 hover:text-blue-700 transition-colors">
            Admin →
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-900 to-blue-700 text-white py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-3xl sm:text-4xl font-bold mb-4">Projektportfolio</h1>
          <p className="text-blue-200 text-lg">
            Entdecken Sie unsere Projekte für erneuerbare Energien und Ressourceneffizienz weltweit.
          </p>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 py-10">
        {/* Filter Bar */}
        <div className="flex flex-wrap gap-3 mb-6 items-center">
          <button
            onClick={() => setActiveFilter('alle')}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              activeFilter === 'alle'
                ? 'bg-blue-700 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300'
            }`}
          >
            🌍 Alle
          </button>
          {CATEGORIES.map(cat => (
            <button key={cat}
              onClick={() => setActiveFilter(cat)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                activeFilter === cat
                  ? 'bg-blue-700 text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300'
              }`}
            >
              {CATEGORY_ICONS[cat]} {CATEGORY_LABELS[cat].de}
            </button>
          ))}
          <input
            type="search"
            placeholder="Suchen…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="ml-auto border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-48"
          />
        </div>

        <p className="text-sm text-gray-400 mb-6">
          {filtered.length} Projekt{filtered.length !== 1 ? 'e' : ''} gefunden
        </p>

        {/* Project Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(project => (
            <Link key={project.id} href={`/projekte/${project.slug}`}
              className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all group"
            >
              {/* Bildbereich */}
              <div className="relative h-44 bg-gradient-to-br from-blue-50 to-green-50 overflow-hidden">
                {project.images && project.images[0] ? (
                  <div className="flex h-full">
                    <img src={project.images[0]} alt={project.title.de}
                      className="w-full h-full object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                    {project.images[1] && (
                      <img src={project.images[1]} alt=""
                        className="w-1/2 h-full object-cover border-l border-white/30 absolute right-0 top-0 bottom-0"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full text-5xl">
                    {CATEGORY_ICONS[project.category]}
                  </div>
                )}
                {/* Status-Badge über dem Bild */}
                <div className={`absolute top-3 right-3 flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm ${STATUS_COLORS[project.status]}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[project.status]}`}></span>
                  {STATUS_LABELS[project.status].de}
                </div>
                {/* Bild-Zähler */}
                {project.images && project.images.length > 0 && (
                  <div className="absolute bottom-2 left-3 text-xs bg-black/40 text-white px-2 py-0.5 rounded-full">
                    📷 {project.images.length} Bild{project.images.length > 1 ? 'er' : ''}
                  </div>
                )}
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                    {CATEGORY_ICONS[project.category]} {CATEGORY_LABELS[project.category].de}
                  </span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-blue-700 transition-colors line-clamp-2">
                  {project.title.de}
                </h3>
                <p className="text-sm text-gray-500 line-clamp-2">{project.shortDescription.de}</p>
                <div className="mt-3 flex items-center gap-3 text-xs text-gray-400">
                  <span>🌍 {project.country}</span>
                  <span>📅 {project.year}</span>
                  {project.budget && <span>💰 CHF {(project.budget / 1e6).toFixed(1)}M</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <div className="text-4xl mb-3">🔍</div>
            <p>Keine Projekte gefunden.</p>
          </div>
        )}
      </main>
    </div>
  );
}
