export type Incident = {
  id: string;
  reference: string;
  description: string;
  category: string | null;
  cause: string | null;
  project: string | null;
  status: "draft" | "submitted";
  anonymous: boolean;
  reporterName: string | null;
  image: string | null;
};

export async function getIncident(id: string): Promise<Incident | null> {
  const res = await fetch(`/api/incidents/${id}`);
  return res.ok ? res.json() : null;
}

export async function getCategories(): Promise<string[]> {
  return (await fetch("/api/categories")).json();
}

export async function getCauses(): Promise<string[]> {
  return (await fetch("/api/causes")).json();
}

export type Project = { id: string; name: string };

export async function getProjects(): Promise<Project[]> {
  return (await fetch("/api/projects")).json();
}

export const CURRENT_USER_NAME = "Ingrid Hansen (eksempel)";
export const EXAMPLE_IMAGE = "bilde.png";
export const imageUrl = (name: string) => `/example/${name}`;

export async function submitIncident(
  incident: Incident,
): Promise<string | null> {
  const res = await fetch(`/api/incidents/${incident.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      description: incident.description,
      category: incident.category,
      cause: incident.cause,
      project: incident.project,
      status: "submitted",
      anonymous: incident.anonymous,
      reporterName: incident.anonymous ? null : CURRENT_USER_NAME,
      image: incident.image,
    }),
  });
  if (res.ok) return null;
  const body = await res.json().catch(() => null);
  return body?.error ?? "Noe gikk galt";
}

export type Suggestion = { summary: string; category: string; cause: string };

export type SuggestResult =
  { ok: true; suggestion: Suggestion } | { ok: false; error: string };

export async function suggestIncident(id: string): Promise<SuggestResult> {
  const res = await fetch(`/api/incidents/${id}/suggest`, { method: "POST" });
  const body = await res.json().catch(() => null);
  if (res.ok) return { ok: true, suggestion: body };
  return { ok: false, error: body?.error ?? "Noe gikk galt" };
}
