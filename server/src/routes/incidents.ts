import { Hono } from "hono";
import {
  categories,
  causes,
  createIncident,
  getIncident,
  listIncidents,
  projects,
  updateIncident,
} from "../data.js";
import { generateIncidentSuggestion, MIN_DESCRIPTION_LENGTH } from "../ai.js";

export const incidentRoutes = new Hono();

incidentRoutes.post("/", async (c) => {
  const { description } = await c.req.json();
  if (typeof description !== "string")
    return c.json({ error: "Beskrivelse mangler" }, 400);
  return c.json(createIncident(description), 201);
});
incidentRoutes.get("/", (c) =>
  c.json(listIncidents().filter((i) => i.status === "submitted")),
);

incidentRoutes.get("/:id", (c) => {
  const incident = getIncident(c.req.param("id"));
  return incident ? c.json(incident) : c.notFound();
});

incidentRoutes.patch("/:id", async (c) => {
  const incident = getIncident(c.req.param("id"));
  if (!incident) return c.notFound();
  const {
    description,
    status,
    category,
    cause,
    project,
    anonymous,
    reporterName,
    image,
  } = await c.req.json();
  if (category !== undefined && !categories.includes(category))
    return c.json({ error: "Ugyldig kategori" }, 400);
  if (cause !== undefined && !causes.includes(cause))
    return c.json({ error: "Ugyldig årsak" }, 400);
  if (project !== undefined && !projects.some((p) => p.id === project))
    return c.json({ error: "Ugyldig prosjekt" }, 400);
  const nextCategory = category !== undefined ? category : incident.category;
  const nextCause = cause !== undefined ? cause : incident.cause;
  const nextProject = project !== undefined ? project : incident.project;
  if (status === "submitted" && (!nextCategory || !nextCause || !nextProject))
    return c.json({ error: "Kategori, årsak og prosjekt må velges" }, 400);
  if (description !== undefined) incident.description = description;
  if (status !== undefined) incident.status = status;
  if (category !== undefined) incident.category = category;
  if (cause !== undefined) incident.cause = cause;
  if (project !== undefined) incident.project = project;
  if (anonymous !== undefined) incident.anonymous = anonymous === true;
  if (typeof reporterName === "string") incident.reporterName = reporterName;
  if (incident.anonymous) incident.reporterName = null;
  if (image === null || typeof image === "string") incident.image = image;
  updateIncident(incident);
  return c.json(incident);
});

incidentRoutes.post("/:id/suggest", async (c) => {
  const incident = getIncident(c.req.param("id"));
  if (!incident) return c.notFound();
  const text = incident.description.trim();
  if (text.length < MIN_DESCRIPTION_LENGTH)
    return c.json({ error: "Beskrivelsen er for kort" }, 422);
  try {
    const suggestion = await generateIncidentSuggestion(text);
    if (suggestion?.isIncident === false) {
      return c.json(
        {
          error:
            "Vi klarte ikke å lage et forslag ut fra teksten. Skriv gjerne mer om hva som skjedde.",
        },
        422,
      );
    }
    if (
      suggestion?.isIncident !== true ||
      typeof suggestion.summary !== "string" ||
      !suggestion.summary.trim() ||
      !categories.includes(suggestion.category) ||
      !causes.includes(suggestion.cause)
    ) {
      throw new Error("Invalid AI suggestion");
    }
    return c.json(suggestion);
  } catch (err) {
    console.error(err);
    return c.json({ error: "AI-forslag feilet" }, 502);
  }
});
