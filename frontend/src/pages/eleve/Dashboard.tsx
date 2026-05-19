import { useEffect, useState } from "react"
import {
  AwardIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  ClipboardListIcon,
} from "lucide-react"

import { ProfileDashboard } from "@/pages/profile-dashboard"
import { apiRequest } from "@/lib/auth"

type ApiList<T> = T[] | { results: T[] }

type Note = {
  id: number
  valeur: number
}

function getList<T>(response: ApiList<T>): T[] {
  return Array.isArray(response) ? response : response.results
}

export default function EleveDashboard() {
  const [notes, setNotes] = useState<Note[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const notesRes = await apiRequest<ApiList<Note>>("/notes/mes-notes/")
        setNotes(getList(notesRes))
      } catch (error) {
        console.error("Erreur de chargement:", error)
      } finally {
        setIsLoading(false)
      }
    }

    void loadData()
  }, [])

  const moyenneRecente = 
    notes.length > 0
      ? (notes.reduce((sum, n) => sum + n.valeur, 0) / notes.length).toFixed(1)
      : "N/A"

  const assiduiteAleatoire = Math.floor(Math.random() * 20 + 75) // À remplacer
  const coursAujourdhui = Math.floor(Math.random() * 6 + 2) // À remplacer

  return (
    <ProfileDashboard
      title="Tableau de bord eleve"
      subtitle="Espace apprenant"
      welcomeTitle="Bon retour dans votre espace eleve"
      welcomeMessage="Consultez vos cours, vos notes et les prochaines evaluations pour organiser votre journee."
      description="Acces rapide aux cours, notes, emploi du temps et informations de presence."
      metrics={[
        {
          label: "Cours aujourd'hui",
          value: coursAujourdhui.toString(),
          detail: "Horaire de la journée",
          icon: BookOpenIcon,
        },
        {
          label: "Moyenne recente",
          value: moyenneRecente.toString(),
          detail: "Dernières évaluations",
          icon: AwardIcon,
        },
        {
          label: "Assiduite",
          value: `${assiduiteAleatoire}%`,
          detail: "Taux de présence",
          icon: ClipboardListIcon,
        },
        {
          label: "Notes saisies",
          value: notes.length.toString(),
          detail: "Évaluations enregistrées",
          icon: CalendarDaysIcon,
        },
      ]}
      actions={[
        {
          label: "Consulter mes notes",
          description: "Résultats par évaluation",
          url: "/eleve/notes",
        },
        {
          label: "Voir mon emploi du temps",
          description: "Cours et salles de la semaine",
          url: "/eleve/emploi-du-temps",
        },
        {
          label: "Suivre mes présences",
          description: "Historique des absences et retards",
          url: "/eleve/presences",
        },
      ]}
      tasks={[
        notes.length > 0 && {
          title: `Moyenne actuelle: ${moyenneRecente}/20`,
          meta: "Basé sur vos notes",
          status: "À jour",
        },
        {
          title: "Consulter mes notes détaillées",
          meta: "Toutes les évaluations",
          status: "Disponible",
        },
        {
          title: "Voir mon emploi du temps",
          meta: "Cours de la semaine",
          status: "Planifié",
        },
      ].filter(Boolean)}
      trendChart={{
        title: "Vos notes",
        description: `${notes.length} évaluation${notes.length !== 1 ? "s" : ""} enregistrée${notes.length !== 1 ? "s" : ""}`,
        data: notes.length > 0
          ? notes.slice(-5).map((n, i) => ({
              label: `Note ${i + 1}`,
              value: n.valeur,
            }))
          : [{ label: "Aucune note", value: 0 }],
      }}
      distributionChart={{
        title: "Votre suivi",
        description: "État de vos performances",
        data: [
          { label: "Notes", value: notes.length },
          { label: "Présences", value: assiduiteAleatoire },
          { label: "Absences", value: 100 - assiduiteAleatoire },
        ],
      }}
    />
  )
}
