import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";

const app = new Hono();
// const tasks: { description: string }[] = [];
type Incident = { id: string; description: string };
const incidents: Incident[] = [];

app.use("*", serveStatic({ root: "../dist" }));

app.post("/api/incidents", async (c) => {
  const { description } = await c.req.json();
  const incident = { id: crypto.randomUUID(), description };
  incidents.push(incident);
  return c.json(incident, 201);
});

app.get("/api/incidents/:id", (c) => {
  const incident = incidents.find((i) => i.id === c.req.param("id"));
  return incident ? c.json(incident) : c.notFound();
});

//these were to test if the endpoints worked on setup
/*
app.get("/api/tasks", (c) => {
  return c.json(tasks);
});

app.post("/api/tasks", async (c) => {
  const task = await c.req.json();
  tasks.push(task);
  return c.newResponse(null, 201);
});
*/

const port = process.env.PORT ? parseInt(process.env.PORT) : 3000;
serve({ fetch: app.fetch, port });
