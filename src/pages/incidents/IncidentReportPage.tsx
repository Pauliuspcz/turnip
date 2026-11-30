import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";

export default function IncidentReportPage() {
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
      <h1>Add your incident here</h1>
      <form onSubmit={handleSubmit}>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button>Add task</button>
      </form>
      <ul>
        {tasks.map((task, index) => (
          <li key={index}>{task.description}</li>
        ))}
      </ul>
      <Link to="/">Back to front page</Link>
    </>
  );
}
