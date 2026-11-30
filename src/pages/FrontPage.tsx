import React from "react";
import { Link } from "react-router";

export default function FrontPage() {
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
