import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router";
import { FaRegCircleLeft } from "react-icons/fa6";
import {
  getCategories,
  getCauses,
  getIncident,
  CURRENT_USER_NAME,
  getProjects,
  type Incident,
  type Project,
  submitIncident,
  suggestIncident,
} from "../../api/incidents.js";
import SelectField from "../../components/SelectField.js";
import ImageCard from "../../components/ImageCard.js";

export default function IncidentControlPage() {
  const { id } = useParams();
  const [incident, setIncident] = useState<Incident | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [causes, setCauses] = useState<string[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [error, setError] = useState("");
  const [suggestError, setSuggestError] = useState("");
  const [suggesting, setSuggesting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let cancelled = false;

    async function loadIncident() {
      setLoading(true);
      setLoadError("");
      setSuggestError("");
      setIncident(null);
      setSuggesting(false);

      if (!id) {
        setLoading(false);
        return;
      }

      try {
        const data = await getIncident(id);

        if (cancelled) return;
        if (!data) return;

        setIncident({
          ...data,
          project: location.state?.project ?? data.project,
          image: location.state?.image ?? data.image,
        });

        setSuggesting(true);
      } catch (error) {
        if (cancelled) return;

        console.error("Failed to load incident:", error);
        setLoadError("Kunne ikke laste avviket. Prøv igjen.");
        return;
      } finally {
        if (!cancelled) setLoading(false);
      }

      try {
        const result = await suggestIncident(id);

        if (cancelled) return;

        if (!result.ok) {
          setSuggestError(result.error);
          return;
        }

        const { summary, category, cause } = result.suggestion;

        setIncident(
          (prev) =>
            prev && {
              ...prev,
              description: summary,
              category,
              cause,
            },
        );
      } catch (error) {
        if (cancelled) return;

        console.error("Failed to generate suggestion:", error);
        setSuggestError(
          "Kunne ikke generere forslag. Du kan fylle ut avviket manuelt.",
        );
      } finally {
        if (!cancelled) setSuggesting(false);
      }
    }

    loadIncident();

    return () => {
      cancelled = true;
    };
  }, [id, location.state]);

  useEffect(() => {
    let cancelled = false;

    async function loadOptions() {
      setOptionsLoading(true);
      setOptionsError("");

      try {
        const [categories, causes, projects] = await Promise.all([
          getCategories(),
          getCauses(),
          getProjects(),
        ]);

        if (cancelled) return;

        setCategories(categories);
        setCauses(causes);
        setProjects(projects);
      } catch (error) {
        if (cancelled) return;

        console.error("Failed to load options:", error);
        setOptionsError(
          "Kunne ikke laste valgmulighetene. Last inn siden på nytt.",
        );
      } finally {
        if (!cancelled) setOptionsLoading(false);
      }
    }

    loadOptions();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSend(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!incident || isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      const submitError = await submitIncident(incident);

      if (submitError) {
        setError(submitError);
        return;
      }

      navigate(`/incident/completed/${incident.id}`, {
        state: {
          ...location.state,
          project: incident.project,
          image: incident.image,
        },
      });
    } catch (error) {
      console.error("Failed to submit incident:", error);
      setError("Kunne ikke sende inn avviket. Prøv igjen.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-dvh bg-white px-6 py-12 font-sans text-black">
      <div className="mx-auto w-full max-w-2xl">
        <Link
          to="/incident"
          state={{
            ...location.state,
            project: incident?.project,
            image: incident?.image,
          }}
          className="mb-8 inline-block hover:underline"
        >
          <FaRegCircleLeft className="size-8 text-[#005bc4] dark:text-[#005bc4]" />
        </Link>

        <p className="mb-2 text-sm">Steg 2/2</p>

        <div className="mb-4 flex gap-1" aria-hidden="true">
          <div className="h-1 flex-1 rounded-full bg-[#005bc4]" />
          <div className="h-1 flex-1 rounded-full bg-[#005bc4]" />
        </div>

        <h1 className="mb-6 text-3xl font-normal">Avviket</h1>

        {loading ? (
          <p role="status">Laster avvik...</p>
        ) : loadError ? (
          <p role="alert" className="text-red-700">
            {loadError}
          </p>
        ) : incident ? (
          <form onSubmit={handleSend}>
            <p className="mb-3">Forslag fra KI</p>

            {suggesting && (
              <p className="mb-3 text-sm text-neutral-600">AI lager forslag…</p>
            )}

            <div className="mb-3 rounded-xl border border-neutral-500 p-4">
              <label htmlFor="summary" className="mb-2 block text-xs">
                Oppsummering - Trykk for å endre
              </label>

              <textarea
                id="summary"
                rows={3}
                disabled={suggesting}
                value={incident.description}
                onChange={(e) =>
                  setIncident({
                    ...incident,
                    description: e.target.value,
                  })
                }
                className="block w-full resize-none bg-transparent text-[#263e30] focus-visible:outline-2 focus-visible:outline-blue-600"
              />
            </div>
            {suggestError && (
              <p role="alert" className="mb-3 text-sm text-red-700">
                {suggestError}
              </p>
            )}
            {optionsLoading && (
              <p role="status" className="mb-3 text-sm text-neutral-600">
                Laster valgmuligheter...
              </p>
            )}

            {optionsError && (
              <p role="alert" className="mb-3 text-sm text-red-700">
                {optionsError}
              </p>
            )}
            <div className="mb-3 rounded-xl border border-neutral-500 p-4">
              <label className="block">
                <span className="mb-1 block text-xs">Kategori - Forslag</span>
                <span className="relative block">
                  <SelectField
                    value={incident.category}
                    options={categories}
                    placeholder="Velg kategori"
                    onChange={(category) =>
                      setIncident({ ...incident, category })
                    }
                    className="w-full cursor-pointer appearance-none bg-transparent py-1 pr-8 text-[#263e30] focus-visible:outline-2 focus-visible:outline-blue-600"
                  />

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 top-0 text-3xl"
                  >
                    ›
                  </span>
                </span>
              </label>
            </div>

            <div className="mb-3 rounded-xl border border-neutral-500 p-4">
              <label className="block">
                <span className="mb-1 block text-xs">
                  Mulig årsak - Forslag
                </span>

                <span className="relative block">
                  <SelectField
                    value={incident.cause}
                    options={causes}
                    placeholder="Velg årsak"
                    onChange={(cause) => setIncident({ ...incident, cause })}
                    className="w-full cursor-pointer appearance-none bg-transparent py-1 pr-8 text-[#263e30] focus-visible:outline-2 focus-visible:outline-blue-600"
                  />

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 top-0 text-3xl"
                  >
                    ›
                  </span>
                </span>
              </label>
            </div>
            <div className="mb-3 rounded-xl border border-neutral-500 p-4">
              <label className="block">
                <span className="mb-1 block text-xs">Prosjekt</span>
                <select
                  required
                  value={incident.project ?? ""}
                  onChange={(e) =>
                    setIncident({ ...incident, project: e.target.value })
                  }
                  className="w-full cursor-pointer bg-transparent py-1 text-[#263e30] focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="mb-4 rounded-xl bg-neutral-200 p-5">
              <label className="mb-5 flex cursor-pointer items-center justify-between">
                Send anonymt
                <input
                  type="checkbox"
                  checked={incident.anonymous}
                  onChange={(e) =>
                    setIncident({
                      ...incident,
                      anonymous: e.target.checked,
                    })
                  }
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-14 items-center rounded-full p-1 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-blue-600 ${
                    incident.anonymous
                      ? "justify-end bg-blue-500"
                      : "justify-start bg-neutral-400"
                  }`}
                >
                  <span className="h-6 w-6 rounded-full bg-white" />
                </span>
              </label>

              {incident.anonymous ? (
                <p className="text-sm text-neutral-700">
                  Når du melder inn anonymt, kan du ikke motta personlig
                  tilbakemelding eller bli kontaktet for oppfølging.
                </p>
              ) : (
                <>
                  <p className="mb-1 text-sm font-semibold text-[#263e30]">
                    {CURRENT_USER_NAME}
                  </p>
                  <p className="text-sm text-neutral-700">
                    Du kan få personlig tilbakemelding og bli kontaktet for
                    oppfølging.
                  </p>
                </>
              )}
            </div>
            {incident.image && (
              <ImageCard
                name={incident.image}
                onRemove={() => setIncident({ ...incident, image: null })}
              />
            )}
            {error && (
              <p role="alert" className="mb-4 text-red-700">
                {error}
              </p>
            )}

            <button
              disabled={
                isSubmitting ||
                optionsLoading ||
                Boolean(optionsError) ||
                suggesting
              }
              type="submit"
              className="w-full cursor-pointer rounded-xl bg-[#005bc4] p-4 text-white hover:bg-[#004ca3] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Sender inn..." : "Send inn"}
            </button>
          </form>
        ) : (
          <p>Avvik ikke funnet</p>
        )}
      </div>
    </main>
  );
}
