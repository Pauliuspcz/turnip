import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { FaRegCircleLeft, FaMicrophone, FaRegImage } from "react-icons/fa6";
import {
  EXAMPLE_IMAGE,
  getProjects,
  createIncident,
  type Project,
} from "../../api/incidents.js";
import ImageCard from "../../components/ImageCard.js";

const DICTATION_EXAMPLES = [
  "jeg så i dag tidlig holdt jeg på å gå på trynet av stillaset ved bygg 321 typ planken vippa fordi noen skruer var løse eller borte helt, gikk bra men noen må sjekke det der",
  "eh armeringa i dekket på tredje stemmer jo ikke med tegningene i det hele tatt så vi stoppa støpinga, noen må se på det før vi kan fortsette",
  "kompisen min kutta seg på hånda på glass som lå i trappa, fikk plaster og sånn men det ligger fortsatt glass der og ingen har ryddet",
  "gipsplatene kom en dag for seint og halvparten var våte liksom, har lagt de til side men vet ikke hvem som skal ringe leverandøren",
  "gravemaskina tok en kabel ved innkjøringa som ikke sto på kartet, ingen skada men strømmen i brakka røk så nå har vi ikke kaffe engang",
  "noen har fjerna rekkverket på andre etasje og ikke satt det opp igjen, holdt på å rygge utfor med trillebåra",
];

export default function IncidentReportPage() {
  const location = useLocation();
  const [description, setDescription] = useState<string>(
    location.state?.description ?? "",
  );
  const [openedAt] = useState(() => new Date());
  const navigate = useNavigate();

  const [project, setProject] = useState<string>(
    location.state?.project ?? "bygg-a",
  );
  const [projects, setProjects] = useState<Project[]>([]);
  const [image, setImage] = useState<string | null>(
    location.state?.image ?? null,
  );
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [projectsError, setProjectsError] = useState<string | null>(null);

  useEffect(() => {
    getProjects()
      .then(setProjects)
      .catch((error) => {
        console.error("Failed to load projects:", error);
        setProjectsError("Kunne ikke laste Prosjekter.");
      });
  }, []);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const incident = await createIncident(description);

      navigate(`/incident/control/${incident.id}`, {
        state: { ...location.state, description, project, image },
      });
    } catch (error) {
      console.error("Failed to create incident:", error);
      setSubmitError("Kunne ikke opprette avvik. Prøv igjen.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-dvh bg-white px-6 py-12 font-sans text-black">
      <div className="mx-auto w-full max-w-2xl">
        <Link to="/" className="mb-8 inline-block hover:underline">
          <FaRegCircleLeft className="size-8 text-[#005bc4] dark:text-[#005bc4]" />
        </Link>

        <p className="mb-2 text-sm">Steg 1/2</p>

        <div className="mb-4 flex gap-1" aria-hidden="true">
          <div className="h-1 flex-1 rounded-full bg-[#005bc4]" />
          <div className="h-1 flex-1 rounded-full bg-neutral-400" />
        </div>

        <h1 className="mb-6 text-3xl font-normal">Hva skjedde?</h1>

        <form onSubmit={handleSubmit}>
          <label htmlFor="description" className="mb-2 block">
            Beskrivelse
          </label>

          <textarea
            id="description"
            rows={6}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Beskriv kort det som skjedde"
            className="mb-4 block w-full resize-none rounded-xl border border-neutral-500 p-4 placeholder:text-black focus-visible:outline-2 focus-visible:outline-blue-600"
          />

          <div className="mb-4 flex gap-4">
            <button
              type="button"
              onClick={() =>
                setDescription(
                  DICTATION_EXAMPLES[
                    Math.floor(Math.random() * DICTATION_EXAMPLES.length)
                  ] ?? "",
                )
              }
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-neutral-500 p-4 text-[#005bc4] hover:bg-gray-50"
            >
              <FaMicrophone size={20} />
              Dikter
            </button>

            <button
              type="button"
              onClick={() => setImage(EXAMPLE_IMAGE)}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-neutral-500 p-4 text-[#005bc4] hover:bg-gray-50"
            >
              <FaRegImage size={20} />
              Legg til bilde
            </button>
          </div>
          {image && <ImageCard name={image} onRemove={() => setImage(null)} />}
          <div className="mb-5 rounded-xl border border-neutral-500 p-4">
            <label
              htmlFor="project"
              className="mb-1 block text-xs text-neutral-600"
            >
              Prosjekt
            </label>
            <select
              id="project"
              value={project}
              onChange={(e) => setProject(e.target.value)}
              className="w-full cursor-pointer bg-white py-1 text-base focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {projectsError && (
              <p role="alert" className="mt-2 text-sm text-red-600">
                {projectsError}
              </p>
            )}
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <p className="mb-2">Dato</p>
              <p className="rounded-xl border border-neutral-500 p-4">
                {openedAt.toLocaleDateString("nb-NO", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
              </p>
            </div>

            <div className="flex-1">
              <p className="mb-2">Klokkeslett</p>
              <p className="rounded-xl border border-neutral-500 p-4">
                {openedAt.toLocaleTimeString("nb-NO", {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                })}
              </p>
            </div>
          </div>

          {submitError && (
            <p role="alert" className="mt-4 text-sm text-red-600">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-16 w-full cursor-pointer rounded-xl bg-[#005bc4] p-4 text-white hover:bg-[#004ca3] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
          >
            {isSubmitting ? "Oppretter avvik" : "Neste"}
          </button>
        </form>
      </div>
    </main>
  );
}
