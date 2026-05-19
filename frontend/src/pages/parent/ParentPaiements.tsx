import { useEffect, useState } from "react"
import {
  CreditCardIcon,
  EyeIcon,
  Loader2Icon,
  RefreshCwIcon,
  AlertCircleIcon,
  CheckCircleIcon,
} from "lucide-react"

import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { apiRequest } from "@/lib/auth"

// ─── Types ────────────────────────────────────────────────────────────────────

type ApiList<T> = T[] | { results: T[] }

type Eleve = {
  id: number
  matricule: string
  utilisateur: {
    first_name: string
    last_name: string
  }
  classe?: {
    nom: string
  }
}

type Paiement = {
  id: number
  eleve: number
  type_frais: number
  numero_recu: string
  nom_eleve: string
  nom_type_frais: string
  annee_scolaire: number
  montant_du: number
  montant_paye: number
  reste_a_payer: number
  statut: string
  date_paiement: string | null
  cree_le: string
}

type PaiementForm = {
  paiement_id: string
  montant: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const statusLabels: Record<string, string> = {
  en_attente: "En attente",
  paye: "Payé",
  partiel: "Partiel",
  annule: "Annulé",
}

const statusVariants: Record<string, "default" | "secondary" | "destructive"> = {
  en_attente: "secondary",
  paye: "default",
  partiel: "secondary",
  annule: "destructive",
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getList<T>(response: ApiList<T>): T[] {
  return Array.isArray(response) ? response : response.results
}

function formatDate(date: string | null): string {
  if (!date) return "-"
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date))
}

function formatMontant(montant: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XOF",
    minimumFractionDigits: 0,
  }).format(montant)
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ParentPaiements() {
  const [eleves, setEleves] = useState<Eleve[]>([])
  const [paiements, setPaiements] = useState<Paiement[]>([])
  const [selectedPaiement, setSelectedPaiement] = useState<Paiement | null>(null)
  const [paiementToPay, setPaiementToPay] = useState<Paiement | null>(null)
  const [form, setForm] = useState<PaiementForm>({ paiement_id: "", montant: "" })
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isViewOpen, setIsViewOpen] = useState(false)
  const [isPayOpen, setIsPayOpen] = useState(false)

  // ── Data loading ───────────────────────────────────────────────────────────

  async function loadData() {
    setIsLoading(true)
    setError("")

    try {
      // Pour les parents, on récupère les paiements de leurs enfants
      // On utilise un endpoint qui retourne les paiements des enfants du parent connecté
      const paiementsResponse = await apiRequest<ApiList<Paiement>>("/paiements/mes-enfants/")
      setPaiements(getList(paiementsResponse))

      // Récupérer aussi la liste des élèves du parent
      const elevesResponse = await apiRequest<ApiList<Eleve>>("/eleves/mes-enfants/")
      setEleves(getList(elevesResponse))
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Chargement des paiements impossible."
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  // ── Group payments by child ────────────────────────────────────────────────

  const paiementsParEleve = paiements.reduce((acc, paiement) => {
    const eleveId = paiement.eleve
    if (!acc[eleveId]) {
      acc[eleveId] = []
    }
    acc[eleveId].push(paiement)
    return acc
  }, {} as Record<number, Paiement[]>)

  // ── Actions ────────────────────────────────────────────────────────────────

  function startView(paiement: Paiement) {
    setSelectedPaiement(paiement)
    setIsViewOpen(true)
  }

  function startPay(paiement: Paiement) {
    setPaiementToPay(paiement)
    setForm({
      paiement_id: String(paiement.id),
      montant: String(paiement.reste_a_payer),
    })
    setError("")
    setSuccess("")
    setIsPayOpen(true)
  }

  function resetPayForm() {
    setPaiementToPay(null)
    setForm({ paiement_id: "", montant: "" })
    setError("")
    setSuccess("")
    setIsPayOpen(false)
  }

  async function handlePayment() {
    if (!paiementToPay) return

    const montant = parseFloat(form.montant)
    if (isNaN(montant) || montant <= 0) {
      setError("Veuillez saisir un montant valide.")
      return
    }

    if (montant > paiementToPay.reste_a_payer) {
      setError("Le montant ne peut pas dépasser le reste à payer.")
      return
    }

    setIsSaving(true)
    setError("")

    try {
      // Mettre à jour le paiement avec le nouveau montant payé
      const nouveauMontantPaye = paiementToPay.montant_paye + montant

      const payload = {
        montant_paye: nouveauMontantPaye,
        statut: nouveauMontantPaye >= paiementToPay.montant_du ? "paye" :
                nouveauMontantPaye > 0 ? "partiel" : "en_attente"
      }

      const updated = await apiRequest<Paiement>(
        `/paiements/liste/${paiementToPay.id}/`,
        { method: "PATCH", body: JSON.stringify(payload) }
      )

      setPaiements((previous) =>
        previous.map((p) => (p.id === updated.id ? updated : p))
      )

      setSuccess("Paiement effectué avec succès.")
      resetPayForm()
      setTimeout(() => setSuccess(""), 3000)
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Paiement impossible. Veuillez réessayer."
      )
    } finally {
      setIsSaving(false)
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <SiteHeader />

        <div className="flex flex-1 flex-col gap-6 p-6">
          {/* ── Page header ── */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Paiements scolaires</h1>
              <p className="text-muted-foreground text-sm">
                Gérez les frais scolaires de vos enfants
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadData()}
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2Icon className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCwIcon className="h-4 w-4" />
              )}
              <span className="ml-2 hidden sm:inline">Actualiser</span>
            </Button>
          </div>

          {/* ── Feedback messages ── */}
          {error && !isPayOpen && !isViewOpen && (
            <div className="bg-destructive/10 text-destructive rounded-md px-4 py-3 text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-md bg-green-50 px-4 py-3 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
              {success}
            </div>
          )}

          {/* ── Summary cards ── */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total dû</CardTitle>
                <CreditCardIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatMontant(paiements.reduce((sum, p) => sum + p.montant_du, 0))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Pour tous les enfants
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total payé</CardTitle>
                <CheckCircleIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatMontant(paiements.reduce((sum, p) => sum + p.montant_paye, 0))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Montants encaissés
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Reste à payer</CardTitle>
                <AlertCircleIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-destructive">
                  {formatMontant(paiements.reduce((sum, p) => sum + p.reste_a_payer, 0))}
                </div>
                <p className="text-xs text-muted-foreground">
                  À régulariser
                </p>
              </CardContent>
            </Card>
          </div>

          {/* ── Payments by child ── */}
          {isLoading ? (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <Loader2Icon className="text-muted-foreground h-8 w-8 animate-spin" />
              </CardContent>
            </Card>
          ) : Object.keys(paiementsParEleve).length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                Aucun paiement trouvé pour vos enfants.
              </CardContent>
            </Card>
          ) : (
            Object.entries(paiementsParEleve).map(([eleveId, paiementsEleve]) => {
              const eleve = eleves.find(e => e.id === Number(eleveId))
              const totalDu = paiementsEleve.reduce((sum, p) => sum + p.montant_du, 0)
              const totalPaye = paiementsEleve.reduce((sum, p) => sum + p.montant_paye, 0)
              const totalReste = paiementsEleve.reduce((sum, p) => sum + p.reste_a_payer, 0)

              return (
                <Card key={eleveId}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>{eleve ? `${eleve.utilisateur.first_name} ${eleve.utilisateur.last_name}` : `Élève ${eleveId}`}</span>
                      <div className="flex gap-2">
                        <Badge variant="outline">
                          {paiementsEleve.length} paiement{paiementsEleve.length !== 1 ? "s" : ""}
                        </Badge>
                        {totalReste > 0 && (
                          <Badge variant="destructive">
                            {formatMontant(totalReste)} à payer
                          </Badge>
                        )}
                      </div>
                    </CardTitle>
                    <CardDescription>
                      {eleve?.classe?.nom && `Classe: ${eleve.classe.nom}`} •
                      Total dû: {formatMontant(totalDu)} •
                      Payé: {formatMontant(totalPaye)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Type de frais</TableHead>
                            <TableHead className="text-right">Montant dû</TableHead>
                            <TableHead className="text-right">Montant payé</TableHead>
                            <TableHead className="text-right">Reste</TableHead>
                            <TableHead>Statut</TableHead>
                            <TableHead>Date paiement</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paiementsEleve.map((paiement) => (
                            <TableRow key={paiement.id}>
                              <TableCell className="font-medium">
                                {paiement.nom_type_frais}
                              </TableCell>
                              <TableCell className="text-right">
                                {formatMontant(paiement.montant_du)}
                              </TableCell>
                              <TableCell className="text-right">
                                {formatMontant(paiement.montant_paye)}
                              </TableCell>
                              <TableCell className="text-right">
                                {paiement.reste_a_payer > 0 ? (
                                  <span className="text-destructive font-medium">
                                    {formatMontant(paiement.reste_a_payer)}
                                  </span>
                                ) : (
                                  <span className="text-green-600 dark:text-green-400">
                                    {formatMontant(0)}
                                  </span>
                                )}
                              </TableCell>
                              <TableCell>
                                <Badge variant={statusVariants[paiement.statut] ?? "secondary"}>
                                  {statusLabels[paiement.statut] ?? paiement.statut}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-sm">
                                {formatDate(paiement.date_paiement)}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => startView(paiement)}
                                    aria-label="Voir détails"
                                  >
                                    <EyeIcon className="h-4 w-4" />
                                  </Button>
                                  {paiement.reste_a_payer > 0 && (
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => startPay(paiement)}
                                      aria-label="Payer"
                                      className="text-green-600 hover:text-green-700"
                                    >
                                      <CreditCardIcon className="h-4 w-4" />
                                    </Button>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>

        {/* ── View dialog ── */}
        <Dialog open={isViewOpen} onOpenChange={(open) => { if (!open) setIsViewOpen(false) }}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Détails du paiement</DialogTitle>
              <DialogDescription>
                Informations sur le paiement #{selectedPaiement?.numero_recu}
              </DialogDescription>
            </DialogHeader>

            {selectedPaiement && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">N° Reçu</Label>
                    <p className="text-sm text-muted-foreground">
                      {selectedPaiement.numero_recu || "-"}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Statut</Label>
                    <Badge variant={statusVariants[selectedPaiement.statut] ?? "secondary"}>
                      {statusLabels[selectedPaiement.statut] ?? selectedPaiement.statut}
                    </Badge>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Élève</Label>
                  <p className="text-sm text-muted-foreground">
                    {selectedPaiement.nom_eleve}
                  </p>
                </div>

                <div>
                  <Label className="text-sm font-medium">Type de frais</Label>
                  <p className="text-sm text-muted-foreground">
                    {selectedPaiement.nom_type_frais}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Montant dû</Label>
                    <p className="text-sm text-muted-foreground">
                      {formatMontant(selectedPaiement.montant_du)}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Montant payé</Label>
                    <p className="text-sm text-muted-foreground">
                      {formatMontant(selectedPaiement.montant_paye)}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Reste</Label>
                    <p className={`text-sm ${selectedPaiement.reste_a_payer > 0 ? 'text-destructive' : 'text-green-600'}`}>
                      {formatMontant(selectedPaiement.reste_a_payer)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Date de paiement</Label>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(selectedPaiement.date_paiement)}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Créé le</Label>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(selectedPaiement.cree_le)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button onClick={() => setIsViewOpen(false)}>
                Fermer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ── Payment dialog ── */}
        <Dialog open={isPayOpen} onOpenChange={(open) => { if (!open) resetPayForm() }}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Effectuer un paiement</DialogTitle>
              <DialogDescription>
                Renseignez le montant à payer pour ce frais scolaire.
              </DialogDescription>
            </DialogHeader>

            {paiementToPay && (
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg">
                  <div className="space-y-2">
                    <p className="text-sm">
                      <strong>Élève:</strong> {paiementToPay.nom_eleve}
                    </p>
                    <p className="text-sm">
                      <strong>Type:</strong> {paiementToPay.nom_type_frais}
                    </p>
                    <p className="text-sm">
                      <strong>Reste à payer:</strong> {formatMontant(paiementToPay.reste_a_payer)}
                    </p>
                  </div>
                </div>

                <form onSubmit={(e) => { e.preventDefault(); void handlePayment() }} className="space-y-4">
                  {error && (
                    <div className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm">
                      {error}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <Label htmlFor="montant">
                      Montant à payer <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="montant"
                      type="number"
                      min={0}
                      max={paiementToPay.reste_a_payer}
                      step="any"
                      placeholder="0"
                      value={form.montant}
                      onChange={(e) => setForm(prev => ({ ...prev, montant: e.target.value }))}
                    />
                    <p className="text-xs text-muted-foreground">
                      Maximum: {formatMontant(paiementToPay.reste_a_payer)}
                    </p>
                  </div>

                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={resetPayForm}
                      disabled={isSaving}
                    >
                      Annuler
                    </Button>
                    <Button type="submit" disabled={isSaving}>
                      {isSaving && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
                      Payer
                    </Button>
                  </DialogFooter>
                </form>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}