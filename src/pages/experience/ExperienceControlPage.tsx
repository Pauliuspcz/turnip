import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  type Experience,
  getExperience,
  getExperienceCategories,
  submitExperience,
  suggestExperience,
} from "../../api/experiences.js";
import SelectField from "../../components/SelectField.js";

export default function ExperienceControlPage() {
  const { id } = useParams();
  const [experience, setExperience] = useState<Experience | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [suggestError, setSuggestError] = useState("");
  const [suggesting, setSuggesting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    setSuggesting(true);
    getExperience(id)
      .then(setExperience)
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
  }, []);

  async function handleSend(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!experience) return;
    const error = await submitExperience(experience);
    if (error) return setError(error);
    navigate(`/experience/completed/${id}`);
  }

  return (
    <>
      <h1>Erfaringen</h1>
      {experience ? (
        <form onSubmit={handleSend}>
          {suggesting && <p>AI lager forslag…</p>}
          <textarea
            rows={6}
            style={{ width: "100%", maxWidth: 600 }}
            disabled={suggesting}
            value={experience.description}
            onChange={(e) =>
              setExperience({ ...experience, description: e.target.value })
            }
          />
          {suggestError && <p>{suggestError}</p>}
          <div>
            <SelectField
              value={experience.category}
              options={categories}
              placeholder="Velg kategori"
              onChange={(category) =>
                setExperience({ ...experience, category })
              }
            />
          </div>
          <div>
            <label>
              Send anonymt
              <input
                type="checkbox"
                checked={experience.anonymous}
                onChange={(e) =>
                  setExperience({ ...experience, anonymous: e.target.checked })
                }
              />
            </label>
            <p>
              Når du melder inn anonymt, kan du ikke motta personlig
              tilbakemelding eller bli kontaktet for oppfølging.
            </p>
          </div>
          {error && <p>{error}</p>}
          <button>Send inn</button>
        </form>
      ) : (
        <p>Erfaring ikke funnet</p>
      )}
      <Link to="/">Tilbake til forside</Link>
    </>
  );
}
