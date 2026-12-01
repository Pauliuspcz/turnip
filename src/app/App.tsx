import { BrowserRouter, Route, Routes } from "react-router";
import FrontPage from "../pages/FrontPage.js";
import IncidentCompletedPage from "../pages/incidents/IncidentCompletedPage.js";
import IncidentControlPage from "../pages/incidents/IncidentControlPage.js";
import IncidentReportPage from "../pages/incidents/IncidentReportPage.js";
import ExperienceCompleted from "../pages/experience/ExperienceCompleted.js";
import ExperienceReportPage from "../pages/experience/ExperienceReportPage.js";
import ExperienceControlPage from "../pages/experience/ExperienceControlPage.js";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={"/"} element={<FrontPage />} />
        <Route path={"/incident"} element={<IncidentReportPage />} />
        <Route
          path={"/incident/control/:id"}
          element={<IncidentControlPage />}
        />
        <Route
          path={"/incident/completed/:id"}
          element={<IncidentCompletedPage />}
        />
        <Route path={"/experience"} element={<ExperienceReportPage />} />
        <Route
          path={"/experience/control/:id"}
          element={<ExperienceControlPage />}
        />
        <Route
          path={"/experience/completed/:id"}
          element={<ExperienceCompleted />}
        />
      </Routes>
    </BrowserRouter>
  );
}
