import { useEffect, useState } from "react"
import {
  BanknoteIcon,
  CircleDollarSignIcon,
  ReceiptTextIcon,
  WalletCardsIcon,
} from "lucide-react"

import { ProfileDashboard } from "@/pages/profile-dashboard"
import { apiRequest } from "@/lib/auth"

type ApiList<T> = T[] | { results: T[] }

type Paiement = {
  id: number
  montant_du: number
  montant_paye: number
  statut: string
}

type TypeFrais = {
  id: number
  nom: string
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

export default function ComptableDashboard() {
  const [paiements, setPaiements] = useState<Paiement[]>([])
  const [typesFrais, setTypesFrais] = useState<TypeFrais[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const [paiementsRes, typesFraisRes] = await Promise.all([
          apiRequest<ApiList<Paiement>>("/paiements/liste/"),
          apiRequest<ApiList<TypeFrais>>("/paiements/types-frais/"),
        ])

        setPaiements(getList(paiementsRes))
        setTypesFrais(getList(typesFraisRes))
      } catch (error) {
        console.error("Erreur de chargement:", error)
      } finally {
        setIsLoading(false)
      }
    }

    void loadData()
  }, [])

  // Calcul des statistiques
  const encaissements = paiements.reduce((sum, p) => sum + p.montant_paye, 0)
  const resteAPayer = paiements.reduce(
    (sum, p) => sum + Math.max(0, p.montant_du - p.montant_paye),
    0
  )
  const recusEmis = paiements.length
  const nbTypesFrais = typesFrais.length

  // Données de tendance: par mois (simplifié avec les données actuelles)
  const trendChartData = [
    {
      label: "Mois",
      value: encaissements / 1000000,
    },
  ]

  // Répartition par statut
  const paiementsByStatus = {
    payes: paiements.filter((p) => p.statut === "paye").length,
    partiels: paiements.filter((p) => p.statut === "partiel").length,
    attente: paiements.filter((p) => p.statut === "en_attente").length,
    relances: 0,
  }

  const metrics = [
    {
      label: "Encaissements",
      value: formatMontant(encaissements),
      detail: "Montant total reçu",
      icon: BanknoteIcon,
    },
    {
      label: "Reste a payer",
      value: formatMontant(resteAPayer),
      detail: "Dossiers non finalisés",
      icon: WalletCardsIcon,
    },
    {
      label: "Recus emis",
      value: recusEmis.toString(),
      detail: "Paiements enregistres",
      icon: ReceiptTextIcon,
    },
    {
      label: "Types de frais",
      value: nbTypesFrais.toString(),
      detail: "Frais actifs configures",
      icon: CircleDollarSignIcon,
    },
  ]

  return (
    <ProfileDashboard
      title="Tableau de bord comptable"
      subtitle="Suivi financier"
      welcomeTitle="Bienvenue dans votre espace comptable"
      welcomeMessage="Suivez les encaissements, les recus et les restes a payer avec les actions financieres du jour."
      description="Pilotage des frais scolaires, encaissements, recus et restes a payer."
      metrics={metrics}
      actions={[
        {
          label: "Enregistrer un paiement",
          description: "Creer un recu et suivre le solde",
          url: "/comptable/paiements",
        },
        {
          label: "Gerer les frais",
          description: "Types de frais et montants",
          url: "/comptable/types-frais",
        },
        {
          label: "Suivre les dossiers",
          description: "Consulter les paiements et situations",
          url: "/comptable/paiements",
        },
      ]}
      tasks={[
        paiementsByStatus.attente > 0 && {
          title: `${paiementsByStatus.attente} paiement${paiementsByStatus.attente > 1 ? "s" : ""} en attente`,
          meta: "Priorité haute",
          status: "Prioritaire",
        },
        paiementsByStatus.partiels > 0 && {
          title: `${paiementsByStatus.partiels} paiement${paiementsByStatus.partiels > 1 ? "s" : ""} partiel${paiementsByStatus.partiels > 1 ? "s" : ""}`,
          meta: "À suivre",
          status: "A traiter",
        },
        {
          title: "Vérifier les encaissements",
          meta: "Suivi mensuel",
          status: "En cours",
        },
      ].filter(Boolean)}
      trendChart={{
        title: "Encaissements",
        description: "Total encaissé actuellement",
        data: [
          { label: "Total", value: encaissements / 1000000 },
        ],
      }}
      distributionChart={{
        title: "Situation des frais",
        description: "Répartition des dossiers",
        data: [
          { label: "Payés", value: paiementsByStatus.payes },
          { label: "Partiels", value: paiementsByStatus.partiels },
          { label: "Attente", value: paiementsByStatus.attente },
          { label: "Relances", value: paiementsByStatus.relances },
        ],
      }}
    />
  )
}
