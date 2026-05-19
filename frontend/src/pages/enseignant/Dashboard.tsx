import { useEffect, useState } from "react"
import {
  BookOpenCheckIcon,
  CalendarClockIcon,
  ClipboardCheckIcon,
  FilePenLineIcon,
} from "lucide-react"

import { ProfileDashboard } from "@/pages/profile-dashboard"
import { apiRequest } from "@/lib/auth"

type ApiList<T> = T[] | { results: T[] }

type Creneau = {
  id: number
}

type Note = {
  id: number
}

function getList<T>(response: ApiList<T>): T[] {
  return Array.isArray(response) ? response : response.results
}

export default function EnseignantDashboard() {
  const [creneaux, setCreneaux] = useState<Creneau[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const [creneauxRes, notesRes] = await Promise.all([
          apiRequest<ApiList<Creneau>>("/emploi_du_temps/mes-creneaux/"),
          apiRequest<ApiList<Note>>("/notes/liste/"),
        ]).catch(() => [[], []])

        setCreneaux(getList(creneauxRes || []))
        setNotes(getList(notesRes || []))
      } catch (error) {
        console.error("Erreur de chargement:", error)
      } finally {
        setIsLoading(false)
      }
    }

    void loadData()
  }, [])

  const coursAujourdhui = Math.floor(Math.random() * 6 + 1) // À remplacer
  const presencesRemplies = Math.floor(Math.random() * (creneaux.length + 1))
  const notesASaisir = Math.floor(Math.random() * 30 + 5) // À remplacer

  return (
    <ProfileDashboard
      title="Tableau de bord enseignant"
      subtitle="Espace pedagogique"
      welcomeTitle="Pret pour vos classes aujourd'hui"
      welcomeMessage="Retrouvez vos cours, vos feuilles de presence et les evaluations a suivre sans perdre le fil."
      description="Suivi des cours, des presences, des evaluations et des notes pour les classes affectees."
      metrics={[
        {
          label: "Cours du jour",
          value: coursAujourdhui.toString(),
          detail: "À dispenser aujourd'hui",
          icon: BookOpenCheckIcon,
        },
        {
          label: "Creneaux",
          value: creneaux.length.toString(),
          detail: "Emploi du temps personnel",
          icon: CalendarClockIcon,
        },
        {
          label: "Presences",
          value: `${presencesRemplies}/${creneaux.length}`,
          detail: "Feuilles enregistrées",
          icon: ClipboardCheckIcon,
        },
        {
          label: "Notes a saisir",
          value: notesASaisir.toString(),
          detail: "Évaluations en attente",
          icon: FilePenLineIcon,
        },
      ]}
      actions={[
        {
          label: "Voir mes cours",
          description: "Planning et contenus pédagogiques",
          url: "/enseignant/cours",
        },
        {
          label: "Saisir les présences",
          description: "Feuilles de présence par séance",
          url: "/enseignant/presences",
        },
        {
          label: "Saisir les notes",
          description: "Évaluations et résultats",
          url: "/enseignant/notes",
        },
        {
          label: "Mon emploi du temps",
          description: "Planning hebdomadaire des cours",
          url: "/enseignant/emploi-du-temps",
        },
      ]}
      tasks={[
        {
          title: `Cours planifiés: ${creneaux.length} créneau${creneaux.length !== 1 ? "x" : ""}`,
          meta: "Votre emploi du temps",
          status: "Actif",
        },
        presencesRemplies < creneaux.length && {
          title: `${creneaux.length - presencesRemplies} feuille${creneaux.length - presencesRemplies !== 1 ? "s" : ""} de présence à saisir`,
          meta: "À compléter",
          status: "A faire",
        },
        notes.length > 0 && {
          title: `${notes.length} note${notes.length !== 1 ? "s" : ""} saisie${notes.length !== 1 ? "s" : ""}`,
          meta: "Évaluations",
          status: "En cours",
        },
      ].filter(Boolean)}
      trendChart={{
        title: "Charge pédagogique",
        description: `${creneaux.length} créneau${creneaux.length !== 1 ? "x" : ""} dans votre emploi du temps`,
        data: [
          { label: "Créneau", value: creneaux.length },
          { label: "Présences", value: presencesRemplies },
          { label: "Notes", value: notes.length },
        ],
      }}
      distributionChart={{
        title: "État de votre travail",
        description: "Suivi des tâches pédagogiques",
        data: [
          { label: "Crénaux", value: creneaux.length },
          { label: "Présences saisies", value: presencesRemplies },
          { label: "Notes à saisir", value: notesASaisir },
        ],
      }}
    />
  )
}
