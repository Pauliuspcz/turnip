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

function checkResponse(res: Response): void {
  if (!res.ok) {
    throw new Error(`HTTP error: ${res.status}`);
  }
}

export async function getIncident(id: string): Promise<Incident | null> {
  const res = await fetch(`/api/incidents/${id}`);

  if (res.status === 404) {
    return null;
  }

  checkResponse(res);

  return res.json();
}

export async function getCategories(): Promise<string[]> {
  const res = await fetch("/api/categories");
  checkResponse(res);
  return res.json();
}

export async function getCauses(): Promise<string[]> {
  const res = await fetch("/api/causes");
  checkResponse(res);
  return res.json();
}

export type Project = { id: string; name: string };

export async function getProjects(): Promise<Project[]> {
  const res = await fetch("/api/projects");
  checkResponse(res);
  return res.json();
}

export const CURRENT_USER_NAME = "Ingrid Hansen (eksempel)";
export const EXAMPLE_IMAGE = "bilde.png";
export const imageUrl = (name: string) => `/example/${name}`;

export async function createIncident(
  description: string,
): Promise<{ id: string }> {
  const res = await fetch("/api/incidents", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ description }),
  });

  checkResponse(res);

  const incident: unknown = await res.json();

  if (
    typeof incident !== "object" ||
    incident === null ||
    !("id" in incident) ||
    typeof incident.id !== "string" ||
    !incident.id.trim()
  ) {
    throw new Error("Invalid incident response");
  }

  return { id: incident.id };
}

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
  if (res.ok) {
    const body = await res.json();
    return { ok: true, suggestion: body };
  }
  const body = await res.json().catch(() => null);
  return {
    ok: false,
    error: body?.error ?? "Noe gikk galt",
  };
}
