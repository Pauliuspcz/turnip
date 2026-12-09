import { Link, useNavigate, useLocation } from "react-router";
import React, { useEffect, useState } from "react";
import { FaRegCircleLeft, FaMicrophone, FaRegImage } from "react-icons/fa6";
import {
  EXAMPLE_IMAGE,
  getProjects,
  type Project,
} from "../../api/incidents.js";
import ImageCard from "../../components/ImageCard.js";

const DICTATION_EXAMPLES = [
  "vi har begynt å prate sammen alle om morran før vi starter og da fant vi ut at røra og ventilasjonen skulle gå på samme sted, sparte oss masse styr",
  "lærte at man må måle fukt i betongen før parketten legges for sist gang måtte vi rive opp hele gulvet, kjipt",
  "vi skrev etasje og rom på pallene når de kom og plutselig slapp vi å lete etter ting hele dagen, burde gjøres overalt egentlig",
  "prøvde å få gipsen ferdig kappa fra leverandøren og det ble mye mindre søppel og støv, anbefales",
  "tips ta bilde av alle rør og kabler i veggen før du lukker den så slipper du å gjette hvor ting er etterpå",
  "eh vi brukte en sånn laser i stedet for snor når vi satte opp veggene og det gikk mye fortere og ble rettere",
];

export default function ExperienceReportPage() {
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

  useEffect(() => {
    getProjects().then(setProjects);
  }, []);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const res = await fetch("/api/experiences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description }),
    });
    if (!res.ok) return;
    const experience = await res.json();
    navigate(`/experience/control/${experience.id}`, {
      state: { ...location.state, description, project, image },
    });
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

        <h1 className="mb-6 text-3xl font-normal text-[#263e30]">
          Hva har du lært?
        </h1>

        <form onSubmit={handleSubmit}>
          <label htmlFor="description" className="mb-2 block text-[#263e30]">
            Beskrivelse
          </label>

          <textarea
            id="description"
            rows={6}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Beskriv kort det du har lært"
            className="mb-4 block w-full resize-none rounded-xl border border-neutral-500 p-4 placeholder:text-[#263e30] focus-visible:outline-2 focus-visible:outline-blue-600"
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
              className="w-full cursor-pointer bg-white py-1 text-base text-[#263e30] focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <p className="mb-2 text-[#263e30]">Dato</p>
              <p className="rounded-xl border border-neutral-500 p-4 text-[#263e30]">
                {openedAt.toLocaleDateString("nb-NO", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
              </p>
            </div>

            <div className="flex-1">
              <p className="mb-2 text-[#263e30]">Klokkeslett</p>
              <p className="rounded-xl border border-neutral-500 p-4">
                {openedAt.toLocaleTimeString("nb-NO", {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                })}
              </p>
            </div>
          </div>

          <button
            type="submit"
            className="mt-16 w-full cursor-pointer rounded-xl bg-[#005bc4] p-4 text-white hover:bg-[#004ca3] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
          >
            Neste
          </button>
        </form>
      </div>
    </main>
  );
}
