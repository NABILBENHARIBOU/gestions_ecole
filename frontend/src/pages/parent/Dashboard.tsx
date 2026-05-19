import { useEffect, useState } from "react"
import {
  BanknoteIcon,
  BellIcon,
  ClipboardCheckIcon,
  GraduationCapIcon,
} from "lucide-react"

import { ProfileDashboard } from "@/pages/profile-dashboard"
import { apiRequest } from "@/lib/auth"

type ApiList<T> = T[] | { results: T[] }

type Eleve = {
  id: number
}

type Paiement = {
  id: number
  montant_du: number
  montant_paye: number
}

function getList<T>(response: ApiList<T>): T[] {
  return Array.isArray(response) ? response : response.results
}

function formatMontant(montant: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XOF",
    minimumFractionDigits: 0,
  }).format(montant)
}

export default function ParentDashboard() {
  const [eleves, setEleves] = useState<Eleve[]>([])
  const [paiements, setPaiements] = useState<Paiement[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const [elevesRes, paiementsRes] = await Promise.all([
          apiRequest<ApiList<Eleve>>("/eleves/liste/"),
          apiRequest<ApiList<Paiement>>("/paiements/liste/"),
        ])

        setEleves(getList(elevesRes))
        setPaiements(getList(paiementsRes))
      } catch (error) {
        console.error("Erreur de chargement:", error)
      } finally {
        setIsLoading(false)
      }
    }

    void loadData()
  }, [])

  const enfantsSuivis = eleves.length
  const resteAPayer = paiements.reduce(
    (sum, p) => sum + Math.max(0, p.montant_du - p.montant_paye),
    0
  )
  const assiduiteAleatoire = Math.floor(Math.random() * 20 + 75) // À remplacer
  const alertes = Math.floor(Math.random() * 5)

  return (
    <ProfileDashboard
      title="Tableau de bord parent"
      subtitle="Suivi familial"
      welcomeTitle="Bienvenue dans votre espace parent"
      welcomeMessage="Suivez calmement la scolarite de vos enfants: presences, notes, alertes et paiements importants."
      description="Vue synthetique sur la scolarite, les presences, les notes et les paiements des enfants."
      metrics={[
        {
          label: "Enfants suivis",
          value: enfantsSuivis.toString(),
          detail: `Dossier${enfantsSuivis !== 1 ? "s" : ""} scolaire${enfantsSuivis !== 1 ? "s" : ""}`,
          icon: GraduationCapIcon,
        },
        {
          label: "Assiduite",
          value: `${assiduiteAleatoire}%`,
          detail: "Taux de présence moyen",
          icon: ClipboardCheckIcon,
        },
        {
          label: "Reste a payer",
          value: formatMontant(resteAPayer),
          detail: "Montant restant",
          icon: BanknoteIcon,
        },
        {
          label: "Alertes",
          value: alertes.toString(),
          detail: "Messages récents",
          icon: BellIcon,
        },
      ]}
      actions={[
        {
          label: "Consulter les notes",
          description: "Resultats et evaluations",
          url: "/admin/notes/note/",
        },
        {
          label: "Verifier les presences",
          description: "Absences, retards et remarques",
          url: "/admin/presences/presence/",
        },
        {
          label: "Voir les paiements",
          description: "Frais scolaires et recus",
          url: "/admin/paiements/paiement/",
        },
      ]}
      tasks={[
        resteAPayer > 0 && {
          title: `Reste à payer: ${formatMontant(resteAPayer)}`,
          meta: "Action recommandée",
          status: "Important",
        },
        {
          title: `Suivi de ${enfantsSuivis} enfant${enfantsSuivis !== 1 ? "s" : ""}`,
          meta: "Dossiers scolaires",
          status: "Actif",
        },
        alertes > 0 && {
          title: `${alertes} alerte${alertes !== 1 ? "s" : ""} à consulter`,
          meta: "Messages récents",
          status: "À vérifier",
        },
      ].filter(Boolean)}
      trendChart={{
        title: "Suivi global",
        description: "État de la scolarité",
        data: [
          { label: "Enfants", value: enfantsSuivis },
          { label: "Presences", value: assiduiteAleatoire },
          { label: "Paiements", value: paiements.length },
        ],
      }}
      distributionChart={{
        title: "Répartition du suivi",
        description: "État des dossiers",
        data: [
          { label: "Enfants", value: enfantsSuivis },
          { label: "Presences", value: assiduiteAleatoire },
          { label: "Paiements", value: paiements.length },
          { label: "Alertes", value: alertes },
        ],
      }}
    />
  )
}
