import React, { useEffect, useState } from "react";
import { Link, NavLink } from "react-router";

export default function FrontPage() {
  const [description, setDescription] = useState("");
  const [tasks, setTasks] = useState<{ description: string }[]>([]);
  async function loadTasks() {
    const res = await fetch("/api/tasks");
    setTasks(await res.json());
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description }),
    });
  }

  return (
    <>
      <h1>Hendelse</h1>
      <div>
        <Link to="/incident">Avvik</Link>
      </div>
      <div>
        <Link to="/experience">Erfaring</Link>
      </div>
    </>
  );
}
