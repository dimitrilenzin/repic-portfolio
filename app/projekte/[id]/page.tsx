import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Project, CATEGORY_LABELS, CATEGORY_ICONS, STATUS_LABELS } from '@/types/project';
import projectsData from '@/data/projects.json';

const STATUS_COLORS: Record<string, string> = {
  aktiv:         'bg-green-100 text-green-800 border-green-200',
  abgeschlossen: 'bg-gray-100 text-gray-700 border-gray-200',
  in_planung:    'bg-blue-100 text-blue-800 border-blue-200',
};

const STATUS_DOT: Record<string, string> = {
  aktiv:         'bg-green-500 animate-pulse',
  abgeschlossen: 'bg-gray-400',
  in_planung:    'bg-blue-500',
};

const STATUS_BANNER: Record<string, string> = {
  aktiv:         'bg-green-50 border-green-200 text-green-800',
  abgeschlossen: 'bg-gray-50 border-gray-200 text-gray-700',
  in_planung:    'bg-blue-50 border-blue-200 text-blue-800',
};

export async function generateStaticParams() {
  return (projectsData.projects as Project[]).map(p => ({ id: p.slug }));
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = (projectsData.projects as Project[]).find(p => p.slug === id);
  if (!project) notFound();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-blue-900 text-lg">
            <span>⚡</span> repic<span className="text-green-600">.ch</span>
          </Link>
          <Link href="/" className="text-sm text-gray-500 hover:text-blue-700">← Alle Projekte</Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10">

        {/* Status-Banner */}
        <div className={`flex items-center gap-3 border rounded-xl px-5 py-3 mb-6 ${STATUS_BANNER[project.status]}`}>
          <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${STATUS_DOT[project.status]}`}></span>
          <span className="font-semibold text-sm">
            Projektstatus: {STATUS_LABELS[project.status].de}
          </span>
          {project.status === 'aktiv' && (
            <span className="ml-auto text-xs opacity-70">Laufzeit seit {project.year}</span>
          )}
          {project.status === 'abgeschlossen' && project.endYear && (
            <span className="ml-auto text-xs opacity-70">Abgeschlossen {project.endYear}</span>
          )}
          {project.status === 'in_planung' && (
            <span className="ml-auto text-xs opacity-70">Start geplant {project.year}</span>
          )}
        </div>

        {/* Hero Card */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden mb-8 shadow-sm">

          {/* Bildergalerie */}
          {project.images && project.images.length > 0 ? (
            <div className={`grid ${project.images.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} gap-0.5 bg-gray-200`}>
              {project.images.slice(0, 2).map((src, i) => (
                <div key={i} className="relative bg-gradient-to-br from-blue-50 to-green-50" style={{ height: '260px' }}>
                  <img src={src} alt={`${project.title.de} – Bild ${i + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const el = e.target as HTMLImageElement;
                      el.style.display = 'none';
                      el.parentElement!.innerHTML = `<div class="flex items-center justify-center h-full text-6xl">${CATEGORY_ICONS[project.category]}</div>`;
                    }}
                  />
                  <div className="absolute bottom-2 right-2 bg-black/40 text-white text-xs px-2 py-0.5 rounded-full">
                    Bild {i + 1}/{project.images!.length}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-52 bg-gradient-to-br from-blue-700 to-green-600 flex items-center justify-center text-7xl">
              {CATEGORY_ICONS[project.category]}
            </div>
          )}

          <div className="p-8">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                {CATEGORY_ICONS[project.category]} {CATEGORY_LABELS[project.category].de}
              </span>
              <span className={`text-sm font-medium px-3 py-1 rounded-full border ${STATUS_COLORS[project.status]} flex items-center gap-1.5`}>
                <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[project.status]}`}></span>
                {STATUS_LABELS[project.status].de}
              </span>
              <span className="text-sm text-gray-400 font-mono">{project.id}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-blue-900 mb-3">{project.title.de}</h1>
            <p className="text-gray-600 text-lg leading-relaxed">{project.shortDescription.de}</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-6 mb-8">
          {/* Details */}
          <div className="sm:col-span-2 space-y-6">
            {project.longDescription && (
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="font-semibold text-gray-800 mb-3">Projektbeschreibung</h2>
                <p className="text-gray-600 leading-relaxed">{project.longDescription.de}</p>
              </div>
            )}

            {/* Multilingual */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-800 mb-4">Beschreibung in allen Sprachen</h2>
              <div className="space-y-4">
                {(['en', 'fr'] as const).map(lang => (
                  <div key={lang} className="border-l-4 border-blue-200 pl-4">
                    <span className="text-xs font-bold text-blue-600 uppercase">{lang}</span>
                    <p className="text-sm text-gray-600 mt-1">{project.shortDescription[lang]}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tags */}
            {project.tags && project.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {project.tags.map(tag => (
                  <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-800 mb-3 text-sm uppercase tracking-wider">Projektinfos</h3>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-gray-400">Land</dt>
                  <dd className="font-semibold text-gray-800">🌍 {project.country} · {project.region}</dd>
                </div>
                <div>
                  <dt className="text-gray-400">Laufzeit</dt>
                  <dd className="font-semibold text-gray-800">
                    {project.year}{project.endYear ? ` – ${project.endYear}` : ' – laufend'}
                  </dd>
                </div>
                {project.budget && (
                  <div>
                    <dt className="text-gray-400">Budget</dt>
                    <dd className="font-semibold text-gray-800">
                      CHF {project.budget.toLocaleString('de-CH')}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {project.partners && project.partners.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h3 className="font-semibold text-gray-800 mb-3 text-sm uppercase tracking-wider">Partner</h3>
                <ul className="space-y-2">
                  {project.partners.map(p => (
                    <li key={p.name} className="text-sm text-gray-600 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-400 flex-shrink-0"></span>
                      {p.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Link href="/admin"
              className="block text-center text-sm bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold px-4 py-2.5 rounded-xl transition-colors"
            >
              ✏️ Im Admin bearbeiten
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
