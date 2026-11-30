import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  getCategories,
  getCauses,
  getIncident,
  type Incident,
  submitIncident,
  suggestIncident,
} from "../../api/incidents.js";
import SelectField from "../../components/SelectField.js";

export default function IncidentControlPage() {
  const { id } = useParams();
  const [incident, setIncident] = useState<Incident | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [causes, setCauses] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [suggesting, setSuggesting] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    setSuggesting(true);
    getIncident(id)
      .then(setIncident)
      .then(() => suggestIncident(id))
      .then((s) => {
        if (s)
          setIncident(
            (prev) =>
              prev && {
                ...prev,
                description: s.summary,
                category: s.category,
                cause: s.cause,
              },
          );
      })
      .finally(() => setSuggesting(false));
  }, [id]);

  useEffect(() => {
    getCategories().then(setCategories);
    getCauses().then(setCauses);
  }, []);

  async function handleSend(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!incident) return;
    const error = await submitIncident(incident);
    if (error) return setError(error);
    navigate(`/incident/completed/${id}`);
  }

  return (
    <>
      <h1>Avviket</h1>
      {incident ? (
        <form onSubmit={handleSend}>
          {suggesting && <p>AI lager forslag…</p>}
          <textarea
            rows={8}
            style={{ width: "100%", maxWidth: 600 }}
            disabled={suggesting}
            value={incident.description}
            onChange={(e) =>
              setIncident({ ...incident, description: e.target.value })
            }
          />
          <div>
            <SelectField
              value={incident.category}
              options={categories}
              placeholder="Velg kategori"
              onChange={(category) => setIncident({ ...incident, category })}
            />
          </div>
          <div>
            <SelectField
              value={incident.cause}
              options={causes}
              placeholder="Velg årsak"
              onChange={(cause) => setIncident({ ...incident, cause })}
            />
          </div>
          <div>
            <label>
              Send anonymt
              <input
                type="checkbox"
                checked={incident.anonymous}
                onChange={(e) =>
                  setIncident({ ...incident, anonymous: e.target.checked })
                }
              />
            </label>
            <p>
              Når du melder inn anonymt, kan du ikke motta personlig
              tilbakemelding eller bli kontaktet for oppfølging.
            </p>
          </div>
          {error && <p>{error}</p>}
          <button>Send</button>
        </form>
      ) : (
        <p>Avvik ikke funnet</p>
      )}
      <Link to="/">Tilbake til frontside</Link>
    </>
  );
}
