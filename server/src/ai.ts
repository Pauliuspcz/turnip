import { GoogleGenAI } from "@google/genai";
import { categories, causes, experienceCategories } from "./data.js";

const ai = new GoogleGenAI({}); // reads GEMINI_API_KEY from .env
const AI_MODELS = (process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite")
  .split(",")
  .map((m) => m.trim());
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
- Et avvik kan være en hendelse, feil, mangel, skade, nestenulykke eller farlig situasjon. Det trenger ikke ha skjedd en ulykke.
- Sett isIncident til true hvis teksten sier hva som er galt eller har skjedd, også når sted, tid eller årsak mangler.
- Ellers: sett isIncident til false og ikke fyll ut de andre feltene.
- Hvis isIncident er true: fyll ut summary, category og cause. Ikke dikt opp noe i summary.

- Skriv i førsteperson ("jeg"), på bokmål, saklig og høflig.
- Ta med ALT arbeideren skriver: hva, hvor, når, konsekvens, hva jeg har gjort, og alle meninger, ønsker og forslag. Ikke utelat noe.
- Ikke legg til fakta. Hvis arbeideren gjetter, skriv det som en antakelse (f.eks. "jeg antar at").
- Fjern slang, banning og fyllord.
- Rekkefølge: hva som ble oppdaget -> hva som skjedde -> hva jeg har gjort -> hva som må gjøres.
- Avslutt med en tydelig forespørsel til leder hvis noe må følges opp.
- Maks 6 korte setninger.

- Hvis noen ble skadet eller nesten ble skadet (f.eks. nesten falt), velg alltid 'Personskade og nestenulykke', også når en annen kategori passer bedre.
- Ellers velg beste kategori. Velg alltid mest sannsynlige årsak ut fra teksten, også når årsaken ikke er nevnt direkte. Bruk "Annet" kun hvis ingen andre er rimelige.

Velg kategori og årsak kun fra de tillatte verdiene.`;

const EXPERIENCE_PROMPT = `Du hjelper en arbeider på byggeplass å dele en erfaring med kollegaer.
Du får arbeiderens uformelle tekst om noe de har lært.

Regler:
- Vurder først om teksten beskriver en konkret erfaring eller lærdom fra arbeidet.
  Hvis den er tom, uforståelig, tull eller for vag: sett isExperience til false og ikke fyll ut de andre feltene. Ikke dikt opp noe.
- Hvis isExperience er true: fyll ut summary og category.
- summary: maks 4 korte setninger på enkelt og naturlig bokmål. Ikke bruk "jeg". Bruk "vi" når flere var med. Unngå passiv ("det ble") og "man".
- Ta med ALT arbeideren skriver: hva som ble gjort, hvilken nytte det ga, og alle meninger, ønsker og forslag. Ikke utelat noe.
- Ikke legg til fakta. Fjern slang, banning og fyllord.
- Velg "Annet" kun hvis ingen andre kategorier passer.

Velg kategori kun fra de tillatte verdiene.`;

async function generateJson(prompt: string, schema: object, text: string) {
  let lastError: unknown;
  for (const model of AI_MODELS) {
    try {
      const res = await ai.models.generateContent({
        model,
        contents: text,
        config: {
          systemInstruction: prompt,
          responseMimeType: "application/json",
          responseJsonSchema: schema,
        },
      });
      return JSON.parse(res.text ?? "");
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number }).status;
      if (status !== 503 && status !== 429) throw err;
      console.warn(`${model} unavailable (${status}), trying next model`);
    }
  }
  throw lastError;
}

export const generateIncidentSuggestion = (text: string) =>
  generateJson(INCIDENT_PROMPT, incidentSchema, text);

export const generateExperienceSuggestion = (text: string) =>
  generateJson(EXPERIENCE_PROMPT, experienceSchema, text);
