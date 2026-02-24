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

// GET /api/projects — alle Projekte zurückgeben
export async function GET() {
  try {
    const projects = readProjects();
    return NextResponse.json({ projects });
  } catch {
    return NextResponse.json({ error: 'Fehler beim Lesen der Projekte' }, { status: 500 });
  }
}

// POST /api/projects — neues Projekt hinzufügen
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Pflichtfelder prüfen
    const required = ['id', 'slug', 'country', 'category', 'status', 'year'];
    for (const field of required) {
      if (!body[field]) {
        return NextResponse.json({ error: `Pflichtfeld fehlt: ${field}` }, { status: 400 });
      }
    }

    const projects = readProjects();

    // Doppelte ID/Slug verhindern
    if (projects.find(p => p.id === body.id)) {
      return NextResponse.json({ error: `Projekt-ID '${body.id}' existiert bereits` }, { status: 409 });
    }
    if (projects.find(p => p.slug === body.slug)) {
      return NextResponse.json({ error: `Slug '${body.slug}' existiert bereits` }, { status: 409 });
    }

    const now = new Date().toISOString();
    const newProject: Project = {
      ...body,
      year:      Number(body.year),
      endYear:   body.endYear   ? Number(body.endYear)   : undefined,
      budget:    body.budget    ? Number(body.budget)     : undefined,
      tags:      body.tags ? body.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : [],
      images:    [body.image1, body.image2].filter(Boolean) as string[],
      partners:  body.partners ?? [],
      createdAt: now,
      updatedAt: now,
    };

    projects.push(newProject);
    writeProjects(projects);

    return NextResponse.json({ success: true, project: newProject }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 });
  }
}
