import React from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import FrontPage from "../pages/FrontPage.js";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={"/"} element={<FrontPage />} />
        <Route path={"/"} element={<FrontPage />} />
      </Routes>
    </BrowserRouter>
  );
}
