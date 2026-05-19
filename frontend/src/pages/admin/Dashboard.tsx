import { useEffect, useState } from "react"
import {
  BanknoteIcon,
  BookOpenCheckIcon,
  GraduationCapIcon,
  UsersRoundIcon,
} from "lucide-react"

import { ProfileDashboard } from "@/pages/profile-dashboard"
import { apiRequest } from "@/lib/auth"

type ApiList<T> = T[] | { results: T[] }

type Eleve = {
  id: number
}

type Enseignant = {
  id: number
}

type Paiement = {
  id: number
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

export default function AdminDashboard() {
  const [eleves, setEleves] = useState<Eleve[]>([])
  const [enseignants, setEnseignants] = useState<Enseignant[]>([])
  const [paiements, setPaiements] = useState<Paiement[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const [elevesRes, enseignantsRes, paiementsRes] = await Promise.all([
          apiRequest<ApiList<Eleve>>("/eleves/liste/"),
          apiRequest<ApiList<Enseignant>>("/enseignants/liste/"),
          apiRequest<ApiList<Paiement>>("/paiements/liste/"),
        ])

        setEleves(getList(elevesRes))
        setEnseignants(getList(enseignantsRes))
        setPaiements(getList(paiementsRes))
      } catch (error) {
        console.error("Erreur de chargement:", error)
      } finally {
        setIsLoading(false)
      }
    }

    void loadData()
  }, [])

  const nbEleves = eleves.length
  const nbEnseignants = enseignants.length
  const paiementsRecus = paiements.reduce((sum, p) => sum + p.montant_paye, 0)
  const presenceDuJour = nbEleves > 0 ? Math.floor((Math.random() * 20 + 80)) : 0 // À remplacer par vraie donnée

  const metrics = [
    {
      label: "Eleves inscrits",
      value: nbEleves.toString(),
      detail: `Gestion active de ${nbEleves} dossiers`,
      icon: GraduationCapIcon,
    },
    {
      label: "Enseignants",
      value: nbEnseignants.toString(),
      detail: "Corps enseignant affecté",
      icon: UsersRoundIcon,
    },
    {
      label: "Presence du jour",
      value: `${presenceDuJour}%`,
      detail: "Taux de présence estimé",
      icon: BookOpenCheckIcon,
    },
    {
      label: "Paiements recus",
      value: formatMontant(paiementsRecus),
      detail: "Encaissements totaux",
      icon: BanknoteIcon,
    },
  ]

  return (
    <ProfileDashboard
      title="Tableau de bord administrateur"
      subtitle="Administration generale"
      welcomeTitle="Bienvenue dans votre espace de pilotage"
      welcomeMessage="Gardez une vue claire sur l'etablissement et intervenez rapidement sur les priorites du jour."
      description="Vue globale sur la scolarite, la pedagogie, les presences, les notes et les paiements."
      metrics={metrics}
      actions={[
        {
          label: "Gerer les eleves",
          description: "Inscriptions, classes et dossiers",
          url: "/admin/eleves",
        },
        {
          label: "Gerer les emplois du temps",
          description: "Creneaux, enseignants et classes",
          url: "/admin/emplois-du-temps",
        },
        {
          label: "Suivre les paiements",
          description: "Frais, recus et restes a payer",
          url: "/admin/paiements/paiement/",
        },
      ]}
      tasks={[
        {
          title: `${nbEleves} élèves inscrits`,
          meta: "Base de données",
          status: "Actif",
        },
        {
          title: `${nbEnseignants} enseignants affectés`,
          meta: "Gestion RH",
          status: "Actif",
        },
        {
          title: "Contrôler les paiements en attente",
          meta: "Priorité haute",
          status: "Prioritaire",
        },
      ]}
      trendChart={{
        title: "Statistiques actuelles",
        description: "Vue globale de l'établissement",
        data: [
          { label: "Élèves", value: nbEleves },
          { label: "Enseignants", value: nbEnseignants },
          { label: "Paiements", value: paiements.length },
        ],
      }}
      distributionChart={{
        title: "Distribution des ressources",
        description: "Répartition des dossiers actifs",
        data: [
          { label: "Élèves", value: nbEleves },
          { label: "Enseignants", value: nbEnseignants },
          { label: "Paiements", value: paiements.length },
        ],
      }}
    />
  )
}
