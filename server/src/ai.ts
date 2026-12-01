import { GoogleGenAI } from "@google/genai";
import { categories, causes, experienceCategories } from "./data.js";

const ai = new GoogleGenAI({}); // reads GEMINI_API_KEY from .env
const AI_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";
export const MIN_DESCRIPTION_LENGTH = 15;

const incidentSchema = {
  type: "object",
  properties: {
    isIncident: { type: "boolean" },
    summary: { type: "string" },
    category: { type: "string", enum: categories },
    cause: { type: "string", enum: causes },
  },
  required: ["isIncident"],
};

const experienceSchema = {
  type: "object",
  properties: {
    isExperience: { type: "boolean" },
    summary: { type: "string" },
    category: { type: "string", enum: experienceCategories },
  },
  required: ["isExperience"],
};

const INCIDENT_PROMPT = `Du hjelper en arbeider på byggeplass å skrive en formell avviksmelding til sin leder.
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

Velg kategori og årsak kun fra de tillatte verdiene.`;

const EXPERIENCE_PROMPT = `Du hjelper en arbeider på byggeplass å dele en erfaring med kollegaer.
Du får arbeiderens uformelle tekst om noe de har lært.

Regler:
- Vurder først om teksten beskriver en konkret erfaring eller lærdom fra arbeidet.
  Hvis den er tom, uforståelig, tull eller for vag: sett isExperience til false og ikke fyll ut de andre feltene. Ikke dikt opp noe.
- Hvis isExperience er true: fyll ut summary og category.
- summary: 1–2 korte setninger på bokmål, nøytral form (ikke "jeg").
- Få fram hva som ble gjort og hvilken nytte det ga.
- Ikke legg til fakta. Fjern slang, banning og fyllord.
- Velg "Annet" kun hvis ingen andre kategorier passer.

Velg kategori kun fra de tillatte verdiene.`;

async function generateJson(prompt: string, schema: object, text: string) {
  const res = await ai.models.generateContent({
    model: AI_MODEL,
    contents: text,
    config: {
      systemInstruction: prompt,
      responseMimeType: "application/json",
      responseJsonSchema: schema,
    },
  });
  return JSON.parse(res.text ?? "");
}

export const generateIncidentSuggestion = (text: string) =>
  generateJson(INCIDENT_PROMPT, incidentSchema, text);

export const generateExperienceSuggestion = (text: string) =>
  generateJson(EXPERIENCE_PROMPT, experienceSchema, text);
