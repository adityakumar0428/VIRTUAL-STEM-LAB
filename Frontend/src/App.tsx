import { Routes, Route, Navigate } from "react-router-dom";

import WelcomeEmailTrigger from "./components/WelcomeEmailTrigger";
import LabManuals from "./pages/LabManuals";
import Welcome from "./pages/Welcome";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import Experiments from "./pages/Experiments";
import Progress from "./pages/Progress";
import OhmsLaw from "./pages/OhmsLaw";
import Courses from "./pages/Courses";
import MyLab from "./pages/MyLab";
import Assignments from "./pages/Assignments";
import Settings from "./pages/Settings";
import OhmsLawManual from "./pages/OhmsLawManual";
import ChemicalReactionsLab from "./pages/ChemicalReactionsLab";
import ChemicalReactionsManual from "./pages/ChemicalReactionsManual";
import ProtectedRoute from "./components/ProtectedRoute";
import FloatingCalculator from "./components/FloatingCalculator";
import ExperimentDetails from "./pages/ExperimentDetails";

function App() {
  return (
    <>
      <WelcomeEmailTrigger />
      <Routes>
        {/* Public pages */}
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Learning platform pages require a signed-in user */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/experiments" element={<Experiments />} />
          <Route path="/lab-manuals/chemical-reactions" element={<ChemicalReactionsManual />} />
          <Route path="/experiments/chemical-reactions" element={<ChemicalReactionsLab />} />
          <Route path="/experiments/ohms-law" element={<OhmsLaw />} />
          <Route path="/lab-manuals/ohms-law" element={<OhmsLawManual />} />
          <Route path="/lab-manuals" element={<LabManuals />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/my-lab" element={<MyLab />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/assignments" element={<Assignments />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/experiments/:slug" element={<ExperimentDetails />}
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <FloatingCalculator />
    </>
  );
}

export default App;
