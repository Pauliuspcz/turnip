import { Link, useNavigate } from "react-router";
import React, { useState } from "react";

export default function ExperienceReportPage() {
  const [description, setDescription] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const res = await fetch("/api/experiences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description }),
    });
    if (!res.ok) return;
    const experience = await res.json();
    navigate(`/experience/control/${experience.id}`);
  }

  return (
    <>
      <h1>Hva har du lært?</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Beskrivelse
          <div>
            <textarea
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </label>
        <button>Neste</button>
        <p>Dikter</p>
        <p>Legg til bilde</p>
        <p>Dato</p>
        <p>Klokkeslett</p>
      </form>
      <Link to="/">Tilbake til forside</Link>
    </>
  );
}
