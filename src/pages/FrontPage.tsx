import { Link } from "react-router";
import logo from "../assets/turnip-logo.png";
import { useEffect, useState } from "react";
import { getProjects, type Project } from "../api/incidents.js";
import { FaTriangleExclamation, FaRegLightbulb } from "react-icons/fa6";

export default function FrontPage() {
  const [project, setProject] = useState("bygg-a");
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    getProjects().then(setProjects);
  }, []);

  return (
    <main className="min-h-dvh bg-white px-6 py-12 font-sans text-black">
      <div className="mx-auto w-full max-w-2xl">
        <img src={logo} alt="Turnip" className="mb-14 h-auto w-40" />

        <h1 className="mb-4 text-3xl font-normal">Hendelse</h1>

        <div className="mb-4 rounded-xl border border-neutral-500 p-4">
          <label
            htmlFor="project"
            className="mb-1 block text-xs text-neutral-600"
          >
            Prosjekt
          </label>

          <select
            id="project"
            value={project}
            onChange={(event) => setProject(event.target.value)}
            className="w-full cursor-pointer bg-white py-1 text-base focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-4">
          <Link
            to="/incident"
            state={{ project }}
            className="block min-h-[154px] rounded-xl border border-red-400 bg-[#ffe5e2] p-5 text-left transition-colors hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
          >
            <h2 className="mb-3 flex items-center gap-2 text-xl font-semibold">
              <FaTriangleExclamation size={24} />
              Registrer avvik
            </h2>
            <p>Meld fra om noe som gikk galt.</p>
          </Link>

          <Link
            to="/experience"
            state={{ project }}
            className="block min-h-[154px] rounded-xl border border-yellow-500 bg-[#fff7d4] p-5 text-left transition-colors hover:bg-yellow-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
          >
            <h2 className="mb-3 flex items-center gap-2 text-xl font-semibold">
              <FaRegLightbulb size={24} />
              Del erfaring
            </h2>
            <p>Del noe andre kan lære av.</p>
          </Link>
        </div>
      </div>
    </main>
  );
}
