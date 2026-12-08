import type { Experience, Incident } from "./types.js";
import { db } from "./db.js";

export const categories = [
  "Utførelse",
  "Materialer og leveranse",
  "Prosjektering og tegninger",
  "Personskade og nestenulykke",
  "Maskiner og utstyr",
  "Stillas og tilkomst",
  "Sikring og verneutstyr",
  "Orden og ryddighet",
  "Miljø og avfall",
  "Skade på eksisterende",
  "Annet",
];

export const causes = [
  "Mangelfull samordning",
  "Manglende opplæring",
  "Tidspress",
  "Feil eller manglende tegninger",
  "Manglende risikovurdering",
  "Feil utstyr",
  "Dårlig kommunikasjon",
  "Brudd på prosedyre",
  "Vær og ytre forhold",
  "Manglende vedlikehold eller kontroll",
  "Annet",
];

export const experienceCategories = [
  "God praksis",
  "Forbedringsforslag",
  "Lærdom fra feil",
  "Ny metode eller løsning",
  "Annet",
];

export const projects = [
  { id: "bygg-a", name: "Bygg A (1042)" },
  { id: "bygg-b", name: "Bygg B (1078)" },
];

export const incidents: Incident[] = [];
export const experiences: Experience[] = [];

function toIncident(row: Record<string, any>): Incident {
  return {
    id: row.id,
    reference: `AVV-${row.id.slice(0, 8).toUpperCase()}`,
    description: row.description,
    category: row.category,
    cause: row.cause,
    project: row.project,
    status: row.status,
    anonymous: row.anonymous === 1,
    reporterName: row.reporter_name,
    image: row.image,
    createdAt: row.created_at,
  };
}

export function createIncident(description: string): Incident {
  const id = crypto.randomUUID();
  db.prepare("INSERT INTO incidents (id, description) VALUES (?, ?)").run(
    id,
    description,
  );
  return getIncident(id)!;
}

export function getIncident(id: string): Incident | undefined {
  const row = db.prepare("SELECT * FROM incidents WHERE id = ?").get(id);
  return row ? toIncident(row) : undefined;
}

export function listIncidents(): Incident[] {
  return db
    .prepare("SELECT * FROM incidents ORDER BY created_at DESC")
    .all()
    .map(toIncident);
}

export function updateIncident(i: Incident): void {
  db.prepare(
    "UPDATE incidents SET description = ?, category = ?, cause = ?, project = ?, status = ?, anonymous = ?, reporter_name = ?, image = ? WHERE id = ?",
  ).run(
    i.description,
    i.category,
    i.cause,
    i.project,
    i.status,
    i.anonymous ? 1 : 0,
    i.reporterName,
    i.image,
    i.id,
  );
}

function toExperience(row: Record<string, any>): Experience {
  return {
    id: row.id,
    reference: `ERF-${row.id.slice(0, 8).toUpperCase()}`,
    description: row.description,
    category: row.category,
    project: row.project,
    status: row.status,
    anonymous: row.anonymous === 1,
    reporterName: row.reporter_name,
    image: row.image,
    createdAt: row.created_at,
  };
}

export function createExperience(description: string): Experience {
  const id = crypto.randomUUID();
  db.prepare("INSERT INTO experiences (id, description) VALUES (?, ?)").run(
    id,
    description,
  );
  return getExperience(id)!;
}

export function getExperience(id: string): Experience | undefined {
  const row = db.prepare("SELECT * FROM experiences WHERE id = ?").get(id);
  return row ? toExperience(row) : undefined;
}

export function listExperiences(): Experience[] {
  return db
    .prepare("SELECT * FROM experiences ORDER BY created_at DESC")
    .all()
    .map(toExperience);
}

export function updateExperience(e: Experience): void {
  db.prepare(
    "UPDATE experiences SET description = ?, category = ?, project = ?, status = ?, anonymous = ?, reporter_name = ?, image = ? WHERE id = ?",
  ).run(
    e.description,
    e.category,
    e.project,
    e.status,
    e.anonymous ? 1 : 0,
    e.reporterName,
    e.image,
    e.id,
  );
}
