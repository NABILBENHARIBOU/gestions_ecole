import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import AdminDashboard from "../pages/admin/Dashboard";
import ComptableDashboard from "../pages/comptable/Dashboard";
import EleveDashboard from "../pages/eleve/Dashboard";
import EnseignantDashboard from "../pages/enseignant/Dashboard";
import ParentDashboard from "../pages/parent/Dashboard";
import AdminProfile from "../pages/admin/Profile";
import EnseignantProfile from "../pages/enseignant/Profile";
import EnseignantCours from "../pages/enseignant/Cours";
import EnseignantPresences from "../pages/enseignant/Presences";
import EnseignantNotes from "../pages/enseignant/Notes";
import EnseignantEmploiDuTemps from "../pages/enseignant/EmploiDuTemps";
import EleveProfile from "../pages/eleve/Profile";
import EleveNotes from "../pages/eleve/Notes";
import ElevePresences from "../pages/eleve/Presences";
import EleveEmploiDuTemps from "../pages/eleve/EmploiDuTemps";
import ParentProfile from "../pages/parent/Profile";
import ComptableProfile from "../pages/comptable/Profile";
import ComptablePaiements from "../pages/comptable/Paiements";
import ComptableTypesFrais from "../pages/comptable/TypesFrais";
import AdminPaiements from "../pages/admin/AdminPaiements";
import ParentPaiements from "../pages/parent/ParentPaiements";
import { RequireAuth } from "./RequireAuth";
import AdminEleves from "@/pages/admin/utilisateurs/AdminEleves";
import AdminParents from "@/pages/admin/utilisateurs/AdminParents";
import AdminComptables from "@/pages/admin/utilisateurs/AdminComptables";
import AdminEnseignants from "@/pages/admin/utilisateurs/AdminEnseignants";
import AdminClasses from "@/pages/admin/Classes";
import AdminCours from "@/pages/admin/Cours";
import AdminMatieres from "@/pages/admin/Matieres";
import AdminAnneesScolaires from "@/pages/admin/AnneesScolaires";
import AdminEmploisDuTemps from "@/pages/admin/EmploisDuTemps";


export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={
            <RequireAuth>
              <Dashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/admin"
          element={
            <RequireAuth roles={["admin"]}>
              <AdminDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/profil"
          element={
            <RequireAuth roles={["admin"]}>
              <AdminProfile />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/eleves"
          element={
            <RequireAuth roles={["admin"]}>
              <AdminEleves />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/parents"
          element={
            <RequireAuth roles={["admin"]}>
              <AdminParents />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/comptables"
          element={
            <RequireAuth roles={["admin"]}>
              <AdminComptables />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/enseignants"
          element={
            <RequireAuth roles={["admin"]}>
              <AdminEnseignants />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/classes"
          element={
            <RequireAuth roles={["admin"]}>
              <AdminClasses />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/cours"
          element={
            <RequireAuth roles={["admin"]}>
              <AdminCours />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/matieres"
          element={
            <RequireAuth roles={["admin"]}>
              <AdminMatieres />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/annees-scolaires"
          element={
            <RequireAuth roles={["admin"]}>
              <AdminAnneesScolaires />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/emplois-du-temps"
          element={
            <RequireAuth roles={["admin"]}>
              <AdminEmploisDuTemps />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/paiements"
          element={
            <RequireAuth roles={["admin"]}>
              <AdminPaiements />
            </RequireAuth>
          }
        />
        <Route
          path="/enseignant"
          element={
            <RequireAuth roles={["enseignant"]}>
              <EnseignantDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/enseignant/profil"
          element={
            <RequireAuth roles={["enseignant"]}>
              <EnseignantProfile />
            </RequireAuth>
          }
        />
        <Route
          path="/enseignant/cours"
          element={
            <RequireAuth roles={["enseignant"]}>
              <EnseignantCours />
            </RequireAuth>
          }
        />
        <Route
          path="/enseignant/presences"
          element={
            <RequireAuth roles={["enseignant"]}>
              <EnseignantPresences />
            </RequireAuth>
          }
        />
        <Route
          path="/enseignant/notes"
          element={
            <RequireAuth roles={["enseignant"]}>
              <EnseignantNotes />
            </RequireAuth>
          }
        />
        <Route
          path="/enseignant/emploi-du-temps"
          element={
            <RequireAuth roles={["enseignant"]}>
              <EnseignantEmploiDuTemps />
            </RequireAuth>
          }
        />
        <Route
          path="/eleve"
          element={
            <RequireAuth roles={["eleve"]}>
              <EleveDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/eleve/profil"
          element={
            <RequireAuth roles={["eleve"]}>
              <EleveProfile />
            </RequireAuth>
          }
        />
        <Route
          path="/eleve/notes"
          element={
            <RequireAuth roles={["eleve"]}>
              <EleveNotes />
            </RequireAuth>
          }
        />
        <Route
          path="/eleve/presences"
          element={
            <RequireAuth roles={["eleve"]}>
              <ElevePresences />
            </RequireAuth>
          }
        />
        <Route
          path="/eleve/emploi-du-temps"
          element={
            <RequireAuth roles={["eleve"]}>
              <EleveEmploiDuTemps />
            </RequireAuth>
          }
        />
        <Route
          path="/parent"
          element={
            <RequireAuth roles={["parent"]}>
              <ParentDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/parent/profil"
          element={
            <RequireAuth roles={["parent"]}>
              <ParentProfile />
            </RequireAuth>
          }
        />
        <Route
          path="/parent/paiements"
          element={
            <RequireAuth roles={["parent"]}>
              <ParentPaiements />
            </RequireAuth>
          }
        />
        <Route
          path="/comptable"
          element={
            <RequireAuth roles={["comptable"]}>
              <ComptableDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/comptable/profil"
          element={
            <RequireAuth roles={["comptable"]}>
              <ComptableProfile />
            </RequireAuth>
          }
        />
        <Route
          path="/comptable/paiements"
          element={
            <RequireAuth roles={["comptable"]}>
              <ComptablePaiements />
            </RequireAuth>
          }
        />
        <Route
          path="/comptable/types-frais"
          element={
            <RequireAuth roles={["comptable"]}>
              <ComptableTypesFrais />
            </RequireAuth>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
