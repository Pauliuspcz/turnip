import { Link, useNavigate, useLocation } from "react-router";
import React, { useState } from "react";

export default function ExperienceReportPage() {
  const location = useLocation();
  const [description, setDescription] = useState<string>(
    location.state?.description ?? "",
  );
  const [openedAt] = useState(() => new Date());
  const navigate = useNavigate();

  const projectName =
    location.state?.project === "bygg-b" ? "Bygg B (1078)" : "Bygg A (1042)";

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
      state: { ...location.state, description },
    });
  }

  return (
    <main className="min-h-dvh bg-white px-6 py-12 font-sans text-black">
      <div className="mx-auto w-full max-w-2xl">
        <Link to="/" className="mb-8 inline-block hover:underline">
          ‹ Tilbake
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
              disabled
              className="flex-1 cursor-not-allowed rounded-xl border border-neutral-500 p-4 text-[#005bc4]"
            >
              Dikter
            </button>

            <button
              type="button"
              disabled
              className="flex-1 cursor-not-allowed rounded-xl border border-neutral-500 p-4 text-[#005bc4]"
            >
              Legg til bilde
            </button>
          </div>

          <div className="mb-5 rounded-xl border border-neutral-500 p-4">
            <p className="mb-1 text-xs text-neutral-600">Prosjekt</p>
            <p className="text-[#263e30]">{projectName}</p>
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
