import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { GoogleGenAI } from "@google/genai";

const app = new Hono();

const categories = [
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
const causes = [
  "Mangelfull samordning",
  "Manglende opplæring",
  "Tidspress",
  "Feil eller manglende tegninger",
  "Manglende risikovurdering",
  "Feil utstyr",
  "Dårlig kommunikasjon",
  "Brudd på prosedyre",
  "Vær og ytre forhold",
  "Annet",
];

const suggestionSchema = {
  type: "object",
  properties: {
    isIncident: { type: "boolean" },
    summary: { type: "string" },
    category: { type: "string", enum: categories },
    cause: { type: "string", enum: causes },
  },
  required: ["summary", "category", "cause"],
};

type Incident = {
  id: string;
  description: string;
  category: string | null;
  cause: string | null;
  status: "draft" | "submitted";
  anonymous: boolean;
};
const incidents: Incident[] = [];
const ai = new GoogleGenAI({}); // reads GEMINI_API_KEY from .env
const AI_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";
const MIN_DESCRIPTION_LENGTH = 15;

app.use("*", serveStatic({ root: "../dist" }));

app.get("/api/categories", (c) => c.json(categories));
app.get("/api/causes", (c) => c.json(causes));

app.post("/api/incidents", async (c) => {
  const { description } = await c.req.json();
  const incident: Incident = {
    id: crypto.randomUUID(),
    description,
    category: null,
    cause: null,
    status: "draft",
    anonymous: false,
  };
  incidents.push(incident);
  return c.json(incident, 201);
});

app.get("/api/incidents/:id", (c) => {
  const incident = incidents.find((i) => i.id === c.req.param("id"));
  return incident ? c.json(incident) : c.notFound();
});

app.patch("/api/incidents/:id", async (c) => {
  const incident = incidents.find((i) => i.id === c.req.param("id"));
  if (!incident) return c.notFound();
  const { description, status, category, cause, anonymous } =
    await c.req.json();
  if (category !== undefined && !categories.includes(category))
    return c.json({ error: "Ugyldig kategori" }, 400);
  if (cause !== undefined && !causes.includes(cause))
    return c.json({ error: "Ugyldig årsak" }, 400);
  const nextCategory = category !== undefined ? category : incident.category;
  const nextCause = cause !== undefined ? cause : incident.cause;
  if (status === "submitted" && (!nextCategory || !nextCause))
    return c.json({ error: "Kategori og årsak må velges" }, 400);
  if (description !== undefined) incident.description = description;
  if (status !== undefined) incident.status = status;
  if (category !== undefined) incident.category = category;
  if (cause !== undefined) incident.cause = cause;
  if (anonymous !== undefined) incident.anonymous = anonymous === true;
  return c.json(incident);
});

app.post("/api/incidents/:id/suggest", async (c) => {
  const incident = incidents.find((i) => i.id === c.req.param("id"));
  if (!incident) return c.notFound();
  const text = incident.description?.trim() ?? "";
  if (text.length < MIN_DESCRIPTION_LENGTH)
    return c.json({ error: "Beskrivelsen er for kort" }, 422);
  try {
    const res = await ai.models.generateContent({
      model: AI_MODEL,
      contents: text,
      config: {
        systemInstruction: `Du hjelper en arbeider på byggeplass å skrive en formell avviksmelding til sin leder.
Du får arbeiderens uformelle tekst. Skriv den om slik arbeideren selv ville skrevet den, profesjonelt.

Regler:
- Vurder først om teksten beskriver en konkret hendelse på byggeplassen.
  Hvis den er tom, uforståelig, tull eller for vag til å vite hva som skjedde:
  sett isIncident til false og ikke fyll ut de andre feltene. Ikke dikt opp noe.
- Hvis isIncident er true: fyll ut summary, category og cause.
- Hvis noen ble skadet eller nesten ble skadet, velg 'Personskade og nestenulykke'
- Skriv i førsteperson ("jeg"), på bokmål, saklig og høflig.
- Ta med ALLE fakta: hva, hvor, når, konsekvens og hva jeg har gjort.
- Ikke legg til fakta. Hvis arbeideren gjetter, skriv det som en antakelse (f.eks. "jeg antar at").
- Fjern slang, banning og fyllord.
- Rekkefølge: hva som ble oppdaget → hva som skjedde → hva jeg har gjort → hva som må gjøres.
- Avslutt med en tydelig forespørsel til leder hvis noe må følges opp.
- Maks 6 korte setninger.
- Velg "Annet" kun hvis ingen andre kategorier eller årsaker passer.

Velg kategori og årsak kun fra de tillatte verdiene.`,
        responseMimeType: "application/json",
        responseJsonSchema: suggestionSchema,
      },
    });
    const suggestion = JSON.parse(res.text ?? "");
    if (!suggestion.isIncident)
      return c.json(
        {
          error:
            "Vi klarte ikke å lage et forslag ut fra teksten. Skriv gjerne mer om hva som skjedde.",
        },
        422,
      );
    return c.json(suggestion);
  } catch (err) {
    console.error(err);
    return c.json({ error: "AI-forslag feilet" }, 502);
  }
});

const port = process.env.PORT ? parseInt(process.env.PORT) : 3000;
serve({ fetch: app.fetch, port });
