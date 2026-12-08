import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router";
import { type Experience, getExperience } from "../../api/experiences.js";
import { getProjects, type Project } from "../../api/incidents.js";
import logo from "../../assets/turnip-logo.png";
import ImageCard from "../../components/ImageCard.js";

export default function ExperienceCompleted() {
  const { id } = useParams();
  const [experience, setExperience] = useState<Experience | null>(null);
  const location = useLocation();

  const [projects, setProjects] = useState<Project[]>([]);
  const project = experience?.project ?? location.state?.project ?? "bygg-a";
  const projectName = projects.find((p) => p.id === project)?.name ?? "";

  useEffect(() => {
    getProjects().then(setProjects);
  }, []);

  useEffect(() => {
    if (id) getExperience(id).then(setExperience);
  }, [id]);

  return (
    <main className="min-h-dvh bg-white px-6 py-12 font-sans text-black">
      <div className="mx-auto w-full max-w-2xl">
        <img src={logo} alt="Turnip" className="mb-14 h-auto w-40" />

        <h1 className="mb-4 text-3xl font-semibold">Erfaring delt!</h1>

        <p className="mb-5">Takk for at du deler.</p>

        {experience && (
          <div className="rounded-xl border border-neutral-500 p-5">
            <p className="mb-3 font-semibold">
              Referansenummer: {experience.reference}
            </p>
            <p className="mb-3 text-sm text-neutral-600">
              Dette har du sendt inn
            </p>

            <p className="mb-4 whitespace-pre-wrap">{experience.description}</p>

            <p>{projectName}</p>

            {experience.anonymous ? (
              <p className="mt-3 font-semibold text-blue-800">Sendt anonymt</p>
            ) : (
              <div className="mt-3">
                <p className="font-semibold text-[#263e30]">
                  Sendt av {experience.reporterName}
                </p>
                <p className="text-sm text-neutral-700">
                  Vi tar kontakt hvis vi har spørsmål
                </p>
              </div>
            )}
          </div>
        )}

        {experience?.image && (
          <div className="mt-4">
            <ImageCard name={experience.image} />
          </div>
        )}

        <div className="mt-16 flex flex-col gap-3">
          <Link
            to="/"
            className="block rounded-xl bg-[#005bc4] p-4 text-center text-white hover:bg-[#004ca3] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
          >
            Tilbake til hjem
          </Link>

          <Link
            to="/experience"
            state={{ project }}
            className="block rounded-xl border border-neutral-500 p-4 text-center text-[#005bc4] hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
          >
            Del en ny erfaring
          </Link>
        </div>
      </div>
    </main>
  );
}
