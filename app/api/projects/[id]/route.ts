import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Project } from '@/types/project';

const DATA_PATH = path.join(process.cwd(), 'data', 'projects.json');

function readProjects(): Project[] {
  const raw = fs.readFileSync(DATA_PATH, 'utf-8');
  return JSON.parse(raw).projects as Project[];
}

function writeProjects(projects: Project[]) {
  fs.writeFileSync(DATA_PATH, JSON.stringify({ projects }, null, 2), 'utf-8');
}

// GET /api/projects/[id]
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const projects = readProjects();
  const project = projects.find(p => p.id === id || p.slug === id);
  if (!project) return NextResponse.json({ error: 'Nicht gefunden' }, { status: 404 });
  return NextResponse.json({ project });
}

// PUT /api/projects/[id] — Projekt aktualisieren
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const projects = readProjects();
    const index = projects.findIndex(p => p.id === id);

    if (index === -1) return NextResponse.json({ error: 'Projekt nicht gefunden' }, { status: 404 });

    const updated: Project = {
      ...projects[index],
      ...body,
      id,                                              // ID nicht überschreibbar
      year:    body.year    ? Number(body.year)    : projects[index].year,
      endYear: body.endYear ? Number(body.endYear) : projects[index].endYear,
      budget:  body.budget  ? Number(body.budget)  : projects[index].budget,
      tags:    typeof body.tags === 'string'
        ? body.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
        : body.tags ?? projects[index].tags,
      images:  body.image1 !== undefined
        ? [body.image1, body.image2].filter(Boolean) as string[]
        : projects[index].images ?? [],
      updatedAt: new Date().toISOString(),
    };

    projects[index] = updated;
    writeProjects(projects);

    return NextResponse.json({ success: true, project: updated });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 });
  }
}

// DELETE /api/projects/[id]
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const projects = readProjects();
    const index = projects.findIndex(p => p.id === id);

    if (index === -1) return NextResponse.json({ error: 'Projekt nicht gefunden' }, { status: 404 });

    const deleted = projects.splice(index, 1)[0];
    writeProjects(projects);

    return NextResponse.json({ success: true, deleted });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 });
  }
}
