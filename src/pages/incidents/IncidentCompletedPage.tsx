import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import type { Incident } from "../../api/incidents.js";

export default function IncidentCompletedPage() {
  const { id } = useParams();
  const [incident, setIncident] = useState<Incident | null>(null);

  useEffect(() => {
    fetch(`/api/incidents/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(setIncident);
  }, [id]);
  return (
    <>
      <h1>Avvik registrert!</h1>
      {incident && <div>{incident.description}</div>}
      <Link to="/">Tilbake til frontside</Link>
    </>
  );
}
