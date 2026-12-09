import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router";
import { FaRegCircleLeft } from "react-icons/fa6";
import {
  type Experience,
  getExperience,
  getExperienceCategories,
  submitExperience,
  suggestExperience,
} from "../../api/experiences.js";
import {
  CURRENT_USER_NAME,
  getProjects,
  type Project,
} from "../../api/incidents.js";
import SelectField from "../../components/SelectField.js";
import ImageCard from "../../components/ImageCard.js";

export default function ExperienceControlPage() {
  const { id } = useParams();
  const [experience, setExperience] = useState<Experience | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [error, setError] = useState("");
  const [suggestError, setSuggestError] = useState("");
  const [suggesting, setSuggesting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!id) return;
    setSuggesting(true);
    getExperience(id)
      .then((e) =>
        setExperience(
          e && {
            ...e,
            project: location.state?.project ?? null,
            image: location.state?.image ?? null,
          },
        ),
      )
      .then(() => suggestExperience(id))
      .then((result) => {
        if (!result.ok) return setSuggestError(result.error);
        setExperience(
          (prev) =>
            prev && {
              ...prev,
              description: result.suggestion.summary,
              category: result.suggestion.category,
            },
        );
      })
      .finally(() => setSuggesting(false));
  }, [id]);

  useEffect(() => {
    getExperienceCategories().then(setCategories);
    getProjects().then(setProjects);
  }, []);

  async function handleSend(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!experience) return;
    const error = await submitExperience(experience);
    if (error) return setError(error);
    navigate(`/experience/completed/${id}`, {
      state: {
        ...location.state,
        project: experience.project,
        image: experience.image,
      },
    });
  }

  return (
    <main className="min-h-dvh bg-white px-6 py-12 font-sans text-black">
      <div className="mx-auto w-full max-w-2xl">
        <Link
          to="/experience"
          state={{
            ...location.state,
            project: experience?.project,
            image: experience?.image,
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

        <h1 className="mb-6 text-3xl font-normal text-[#263e30]">Erfaringen</h1>

        {experience ? (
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
                value={experience.description}
                onChange={(e) =>
                  setExperience({
                    ...experience,
                    description: e.target.value,
                  })
                }
                className="block w-full resize-none bg-transparent text-[#263e30] focus-visible:outline-2 focus-visible:outline-blue-600"
              />
            </div>

            {suggestError && (
              <p className="mb-3 text-sm text-red-700">{suggestError}</p>
            )}

            <div className="mb-3 rounded-xl border border-neutral-500 p-4">
              <label className="block">
                <span className="mb-1 block text-xs">Kategori - Forslag</span>

                <span className="relative block">
                  <SelectField
                    value={experience.category}
                    options={categories}
                    placeholder="Velg kategori"
                    onChange={(category) =>
                      setExperience({ ...experience, category })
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
                <span className="mb-1 block text-xs">Prosjekt</span>
                <select
                  required
                  value={experience.project ?? ""}
                  onChange={(e) =>
                    setExperience({ ...experience, project: e.target.value })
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
                  checked={experience.anonymous}
                  onChange={(e) =>
                    setExperience({
                      ...experience,
                      anonymous: e.target.checked,
                    })
                  }
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-14 items-center rounded-full p-1 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-blue-600 ${
                    experience.anonymous
                      ? "justify-end bg-blue-500"
                      : "justify-start bg-neutral-400"
                  }`}
                >
                  <span className="h-6 w-6 rounded-full bg-white" />
                </span>
              </label>

              {experience.anonymous ? (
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
            {experience.image && (
              <ImageCard
                name={experience.image}
                onRemove={() => setExperience({ ...experience, image: null })}
              />
            )}

            {error && <p className="mb-4 text-red-700">{error}</p>}

            <button
              type="submit"
              className="w-full cursor-pointer rounded-xl bg-[#005bc4] p-4 text-white hover:bg-[#004ca3] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
            >
              Send inn
            </button>
          </form>
        ) : (
          <p>Erfaring ikke funnet</p>
        )}
      </div>
    </main>
  );
}
