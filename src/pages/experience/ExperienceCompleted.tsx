import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { type Experience, getExperience } from "../../api/experiences.js";

export default function ExperienceCompleted() {
  const { id } = useParams();
  const [experience, setExperience] = useState<Experience | null>(null);

  useEffect(() => {
    if (id) getExperience(id).then(setExperience);
  }, [id]);

  return (
    <>
      <h1>Erfaring delt, takk!</h1>
      {experience && (
        <div>
          <p>{experience.description}</p>
          <p>Kategori: {experience.category}</p>
        </div>
      )}
      <Link to="/">Tilbake til forside</Link>
    </>
  );
}
