import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

export default function IncidentControlPage() {
  const { id } = useParams();
  const [incident, setIncident] = useState<{
    id: string;
    description: string;
  } | null>(null);

  useEffect(() => {
    fetch(`/api/incidents/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(setIncident);
  }, [id]);

  return (
    <>
      <h1>Avviket</h1>
      {incident ? <p>{incident.description}</p> : <p>Avvik ikke funnet</p>}
      <Link to="/">Tilbake til frontside</Link>
    </>
  );
}
