import React, { useState } from "react";
import { Link, useNavigate } from "react-router";

export default function IncidentReportPage() {
  const [description, setDescription] = useState("");

  const navigate = useNavigate();

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const res = await fetch("/api/incidents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description }),
    });
    const incident = await res.json();
    navigate(`/incident/control/${incident.id}`);
  }

  return (
    <>
      <h1>Hva skjedde?</h1>
      <form onSubmit={handleSubmit}>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button>Neste</button>
        <p>ex. Bygg A</p>
        <div>
          <p>Dato her</p>
        </div>
        <div>
          <p>Klokkeslett her</p>
        </div>
      </form>
      <Link to="/">Tilbake til frontside</Link>
    </>
  );
}
