import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { categories, causes, experienceCategories, projects } from "./data.js";
import { incidentRoutes } from "./routes/incidents.js";
import { experienceRoutes } from "./routes/experiences.js";

const app = new Hono();

app.use("*", serveStatic({ root: "../dist" }));

app.get("/api/categories", (c) => c.json(categories));
app.get("/api/causes", (c) => c.json(causes));
app.get("/api/experience-categories", (c) => c.json(experienceCategories));
app.get("/api/projects", (c) => c.json(projects));

app.route("/api/incidents", incidentRoutes);
app.route("/api/experiences", experienceRoutes);

const port = process.env.PORT ? parseInt(process.env.PORT) : 3000;
serve({ fetch: app.fetch, port });
