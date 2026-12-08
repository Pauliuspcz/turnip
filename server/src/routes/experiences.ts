import { Hono } from "hono";
import {
  createExperience,
  experienceCategories,
  getExperience,
  listExperiences,
  projects,
  updateExperience,
} from "../data.js";
import { generateExperienceSuggestion, MIN_DESCRIPTION_LENGTH } from "../ai.js";

export const experienceRoutes = new Hono();

experienceRoutes.get("/", (c) =>
  c.json(listExperiences().filter((e) => e.status === "submitted")),
);

experienceRoutes.post("/", async (c) => {
  const { description } = await c.req.json();
  if (typeof description !== "string")
    return c.json({ error: "Beskrivelse mangler" }, 400);
  return c.json(createExperience(description), 201);
});

experienceRoutes.get("/:id", (c) => {
  const experience = getExperience(c.req.param("id"));
  return experience ? c.json(experience) : c.notFound();
});

experienceRoutes.patch("/:id", async (c) => {
  const experience = getExperience(c.req.param("id"));
  if (!experience) return c.notFound();
  const {
    description,
    status,
    category,
    project,
    anonymous,
    reporterName,
    image,
  } = await c.req.json();
  if (category !== undefined && !experienceCategories.includes(category))
    return c.json({ error: "Ugyldig kategori" }, 400);
  if (project !== undefined && !projects.some((p) => p.id === project))
    return c.json({ error: "Ugyldig prosjekt" }, 400);
  const nextCategory = category !== undefined ? category : experience.category;
  const nextProject = project !== undefined ? project : experience.project;
  if (status === "submitted" && (!nextCategory || !nextProject))
    return c.json({ error: "Kategori og prosjekt må velges" }, 400);
  if (description !== undefined) experience.description = description;
  if (status !== undefined) experience.status = status;
  if (category !== undefined) experience.category = category;
  if (project !== undefined) experience.project = project;
  if (anonymous !== undefined) experience.anonymous = anonymous === true;
  if (typeof reporterName === "string") experience.reporterName = reporterName;
  if (experience.anonymous) experience.reporterName = null;
  if (image === null || typeof image === "string") experience.image = image;
  updateExperience(experience);
  return c.json(experience);
});

experienceRoutes.post("/:id/suggest", async (c) => {
  const experience = getExperience(c.req.param("id"));
  if (!experience) return c.notFound();
  const text = experience.description.trim();
  if (text.length < MIN_DESCRIPTION_LENGTH)
    return c.json({ error: "Beskrivelsen er for kort" }, 422);
  try {
    const suggestion = await generateExperienceSuggestion(text);
    if (!suggestion.isExperience)
      return c.json(
        {
          error:
            "Vi klarte ikke å lage et forslag ut fra teksten. Skriv gjerne mer om hva du har lært.",
        },
        422,
      );
    return c.json(suggestion);
  } catch (err) {
    console.error(err);
    return c.json({ error: "AI-forslag feilet" }, 502);
  }
});
