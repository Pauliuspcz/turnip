import { CURRENT_USER_NAME } from "./incidents.js";

export type Experience = {
  id: string;
  reference: string;
  description: string;
  category: string | null;
  project: string | null;
  status: "draft" | "submitted";
  anonymous: boolean;
  reporterName: string | null;
  image: string | null;
};

export type ExperienceSuggestion = { summary: string; category: string };

export type SuggestResult =
  { ok: true; suggestion: ExperienceSuggestion } | { ok: false; error: string };

export async function getExperience(id: string): Promise<Experience | null> {
  const res = await fetch(`/api/experiences/${id}`);
  return res.ok ? res.json() : null;
}

export async function getExperienceCategories(): Promise<string[]> {
  return (await fetch("/api/experience-categories")).json();
}

export async function suggestExperience(id: string): Promise<SuggestResult> {
  const res = await fetch(`/api/experiences/${id}/suggest`, { method: "POST" });
  const body = await res.json().catch(() => null);
  if (res.ok) return { ok: true, suggestion: body };
  return { ok: false, error: body?.error ?? "Noe gikk galt" };
}

export async function submitExperience(
  experience: Experience,
): Promise<string | null> {
  const res = await fetch(`/api/experiences/${experience.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      description: experience.description,
      category: experience.category,
      project: experience.project,
      status: "submitted",
      anonymous: experience.anonymous,
      reporterName: experience.anonymous ? null : CURRENT_USER_NAME,
      image: experience.image,
    }),
  });
  if (res.ok) return null;
  const body = await res.json().catch(() => null);
  return body?.error ?? "Noe gikk galt";
}
