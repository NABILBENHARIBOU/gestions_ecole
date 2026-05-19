import type { FormEvent } from "react"
import { useEffect, useMemo, useState } from "react"
import {
  EditIcon,
  Loader2Icon,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
  Trash2Icon,
  XIcon,
  EyeIcon,
  DownloadIcon,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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

type TypeFrais = {
  id: number
  nom: string
  montant: number
}

type AnneeScolaire = {
  id: number
  nom: string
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
  eleve_details?: Eleve
  type_frais_details?: TypeFrais
}

type PaiementForm = {
  eleve: string
  type_frais: string
  annee_scolaire: string
  montant_du: string
  montant_paye: string
  statut: string
  notes: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const emptyForm: PaiementForm = {
  eleve: "",
  type_frais: "",
  annee_scolaire: "",
  montant_du: "",
  montant_paye: "",
  statut: "en_attente",
  notes: "",
}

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

export default function AdminPaiements() {
  const [paiements, setPaiements] = useState<Paiement[]>([])
  const [eleves, setEleves] = useState<Eleve[]>([])
  const [typesFrais, setTypesFrais] = useState<TypeFrais[]>([])
  const [annees, setAnnees] = useState<AnneeScolaire[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedPaiement, setSelectedPaiement] = useState<Paiement | null>(null)
  const [paiementToDelete, setPaiementToDelete] = useState<Paiement | null>(null)
  const [form, setForm] = useState<PaiementForm>(emptyForm)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isViewOpen, setIsViewOpen] = useState(false)

  // ── Filtered list ──────────────────────────────────────────────────────────

  const filteredPaiements = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return paiements.filter((paiement) => {
      const matchesSearch =
        !normalizedSearch ||
        [
          paiement.numero_recu,
          paiement.nom_eleve,
          paiement.nom_type_frais,
          paiement.statut,
        ]
          .filter(Boolean)
          .some((field) => field.toLowerCase().includes(normalizedSearch))

      const matchesStatus = statusFilter === "all" || paiement.statut === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [paiements, search, statusFilter])

  // ── Data loading ───────────────────────────────────────────────────────────

  async function loadData() {
    setIsLoading(true)
    setError("")

    try {
      const [
        paiementsResponse,
        elevesResponse,
        typesFraisResponse,
        anneesResponse,
      ] = await Promise.all([
        apiRequest<ApiList<Paiement>>("/paiements/liste/"),
        apiRequest<ApiList<Eleve>>("/eleves/liste/"),
        apiRequest<ApiList<TypeFrais>>("/paiements/types-frais/"),
        apiRequest<ApiList<AnneeScolaire>>("/eleves/annees/"),
      ])

      setPaiements(getList(paiementsResponse))
      setEleves(getList(elevesResponse))
      setTypesFrais(getList(typesFraisResponse))
      setAnnees(getList(anneesResponse))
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

  // ── Helpers ────────────────────────────────────────────────────────────────

  function getEleveLabel(eleve: Eleve): string {
    return `${eleve.utilisateur.first_name} ${eleve.utilisateur.last_name} (${eleve.matricule})`
  }

  function updateField<K extends keyof PaiementForm>(
    field: K,
    value: PaiementForm[K]
  ) {
    setForm((previous) => ({ ...previous, [field]: value }))
  }

  // Auto-fill montant_du when type_frais changes
  function handleTypeFraisChange(value: string) {
    updateField("type_frais", value)
    const found = typesFrais.find((t) => String(t.id) === value)
    if (found) {
      updateField("montant_du", String(found.montant))
    }
  }

  // ── CRUD actions ───────────────────────────────────────────────────────────

  function resetForm() {
    setSelectedPaiement(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(false)
  }

  function startCreate() {
    setSelectedPaiement(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(true)
  }

  function startEdit(paiement: Paiement) {
    setSelectedPaiement(paiement)
    setForm({
      eleve: String(paiement.eleve),
      type_frais: String(paiement.type_frais),
      annee_scolaire: String(paiement.annee_scolaire),
      montant_du: String(paiement.montant_du),
      montant_paye: String(paiement.montant_paye),
      statut: paiement.statut,
      notes: "",
    })
    setError("")
    setSuccess("")
    setIsFormOpen(true)
  }

  function startView(paiement: Paiement) {
    setSelectedPaiement(paiement)
    setIsViewOpen(true)
  }

  function startDelete(paiement: Paiement) {
    setPaiementToDelete(paiement)
    setError("")
    setIsDeleteOpen(true)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError("")
    setSuccess("")

    // ── Validation ────────────────────────────────────────────────────────
    if (!form.eleve || !form.type_frais || !form.annee_scolaire) {
      setError("Veuillez remplir tous les champs obligatoires.")
      return
    }

    const montantDu = parseFloat(form.montant_du)
    const montantPaye = parseFloat(form.montant_paye)

    if (isNaN(montantDu) || montantDu <= 0) {
      setError("Le montant dû doit être un nombre positif.")
      return
    }

    if (isNaN(montantPaye) || montantPaye < 0) {
      setError("Le montant payé doit être un nombre positif ou nul.")
      return
    }

    if (montantPaye > montantDu) {
      setError("Le montant payé ne peut pas dépasser le montant dû.")
      return
    }

    // ── Compute statut automatically if not overridden ─────────────────────
    let statut = form.statut
    if (statut === "en_attente") {
      if (montantPaye === 0) statut = "en_attente"
      else if (montantPaye >= montantDu) statut = "paye"
      else statut = "partiel"
    }

    const payload = {
      eleve: Number(form.eleve),
      type_frais: Number(form.type_frais),
      annee_scolaire: Number(form.annee_scolaire),
      montant_du: montantDu,
      montant_paye: montantPaye,
      statut,
      notes: form.notes,
    }

    setIsSaving(true)

    try {
      if (selectedPaiement) {
        // Update
        const updated = await apiRequest<Paiement>(
          `/paiements/liste/${selectedPaiement.id}/`,
          { method: "PATCH", body: JSON.stringify(payload) }
        )
        setPaiements((previous) =>
          previous.map((p) => (p.id === updated.id ? updated : p))
        )
        setSuccess("Paiement mis à jour avec succès.")
      } else {
        // Create
        const created = await apiRequest<Paiement>("/paiements/liste/", {
          method: "POST",
          body: JSON.stringify(payload),
        })
        setPaiements((previous) => [created, ...previous])
        setSuccess("Paiement créé avec succès.")
      }

      resetForm()
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Enregistrement impossible. Vérifiez les données saisies."
      )
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete() {
    if (!paiementToDelete) return

    setIsDeleting(true)
    setError("")

    try {
      await apiRequest(`/paiements/liste/${paiementToDelete.id}/`, {
        method: "DELETE",
      })
      setPaiements((previous) =>
        previous.filter((p) => p.id !== paiementToDelete.id)
      )
      setIsDeleteOpen(false)
      setPaiementToDelete(null)
      setSuccess("Paiement supprimé avec succès.")
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Suppression impossible."
      )
    } finally {
      setIsDeleting(false)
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
              <h1 className="text-2xl font-bold tracking-tight">Gestion des paiements</h1>
              <p className="text-muted-foreground text-sm">
                Administration complète des frais scolaires et paiements
              </p>
            </div>
            <div className="flex gap-2">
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
              <Button size="sm" onClick={startCreate}>
                <PlusIcon className="h-4 w-4" />
                <span className="ml-2">Nouveau paiement</span>
              </Button>
            </div>
          </div>

          {/* ── Feedback messages ── */}
          {error && !isFormOpen && !isDeleteOpen && !isViewOpen && (
            <div className="bg-destructive/10 text-destructive rounded-md px-4 py-3 text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-md bg-green-50 px-4 py-3 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
              {success}
            </div>
          )}

          {/* ── Filters ── */}
          <Card>
            <CardContent className="pt-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <SearchIcon className="text-muted-foreground absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
                  <Input
                    placeholder="Rechercher par élève, reçu, type de frais…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9"
                  />
                  {search && (
                    <button
                      className="text-muted-foreground hover:text-foreground absolute right-3 top-1/2 -translate-y-1/2"
                      onClick={() => setSearch("")}
                      aria-label="Effacer la recherche"
                    >
                      <XIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <Select
                  value={statusFilter}
                  onValueChange={setStatusFilter}
                >
                  <SelectTrigger className="w-full sm:w-44">
                    <SelectValue placeholder="Tous les statuts" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    {Object.entries(statusLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* ── Table ── */}
          <Card>
            <CardHeader>
              <CardTitle>Liste des paiements</CardTitle>
              <CardDescription>
                {filteredPaiements.length} paiement
                {filteredPaiements.length !== 1 ? "s" : ""} trouvé
                {filteredPaiements.length !== 1 ? "s" : ""}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2Icon className="text-muted-foreground h-8 w-8 animate-spin" />
                </div>
              ) : filteredPaiements.length === 0 ? (
                <div className="text-muted-foreground py-12 text-center text-sm">
                  {search || statusFilter !== "all"
                    ? "Aucun paiement ne correspond à votre recherche."
                    : "Aucun paiement enregistré pour le moment."}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>N° Reçu</TableHead>
                        <TableHead>Élève</TableHead>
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
                      {filteredPaiements.map((paiement) => (
                        <TableRow key={paiement.id}>
                          <TableCell className="font-mono text-xs">
                            {paiement.numero_recu || "-"}
                          </TableCell>
                          <TableCell className="font-medium">
                            {paiement.nom_eleve}
                          </TableCell>
                          <TableCell>{paiement.nom_type_frais}</TableCell>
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
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => startEdit(paiement)}
                                aria-label="Modifier"
                              >
                                <EditIcon className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => startDelete(paiement)}
                                aria-label="Supprimer"
                                className="text-destructive hover:text-destructive"
                              >
                                <Trash2Icon className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* ── Create / Edit dialog ── */}
        <Dialog open={isFormOpen} onOpenChange={(open) => { if (!open) resetForm() }}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {selectedPaiement ? "Modifier le paiement" : "Nouveau paiement"}
              </DialogTitle>
              <DialogDescription>
                {selectedPaiement
                  ? "Modifiez les informations du paiement ci-dessous."
                  : "Remplissez le formulaire pour enregistrer un nouveau paiement."}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              {error && (
                <div className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm">
                  {error}
                </div>
              )}

              {/* Élève */}
              <div className="space-y-1.5">
                <Label htmlFor="eleve">
                  Élève <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={form.eleve}
                  onValueChange={(v) => updateField("eleve", v)}
                >
                  <SelectTrigger id="eleve">
                    <SelectValue placeholder="Sélectionner un élève…" />
                  </SelectTrigger>
                  <SelectContent>
                    {eleves.map((eleve) => (
                      <SelectItem key={eleve.id} value={String(eleve.id)}>
                        {getEleveLabel(eleve)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Type de frais */}
              <div className="space-y-1.5">
                <Label htmlFor="type_frais">
                  Type de frais <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={form.type_frais}
                  onValueChange={handleTypeFraisChange}
                >
                  <SelectTrigger id="type_frais">
                    <SelectValue placeholder="Sélectionner un type…" />
                  </SelectTrigger>
                  <SelectContent>
                    {typesFrais.map((type) => (
                      <SelectItem key={type.id} value={String(type.id)}>
                        {type.nom} — {formatMontant(type.montant)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Année scolaire */}
              <div className="space-y-1.5">
                <Label htmlFor="annee_scolaire">
                  Année scolaire <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={form.annee_scolaire}
                  onValueChange={(v) => updateField("annee_scolaire", v)}
                >
                  <SelectTrigger id="annee_scolaire">
                    <SelectValue placeholder="Sélectionner une année…" />
                  </SelectTrigger>
                  <SelectContent>
                    {annees.map((annee) => (
                      <SelectItem key={annee.id} value={String(annee.id)}>
                        {annee.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Montants */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="montant_du">
                    Montant dû <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="montant_du"
                    type="number"
                    min={0}
                    step="any"
                    placeholder="0"
                    value={form.montant_du}
                    onChange={(e) => updateField("montant_du", e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="montant_paye">
                    Montant payé <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="montant_paye"
                    type="number"
                    min={0}
                    step="any"
                    placeholder="0"
                    value={form.montant_paye}
                    onChange={(e) => updateField("montant_paye", e.target.value)}
                  />
                </div>
              </div>

              {/* Statut */}
              <div className="space-y-1.5">
                <Label htmlFor="statut">Statut</Label>
                <Select
                  value={form.statut}
                  onValueChange={(v) => updateField("statut", v)}
                >
                  <SelectTrigger id="statut">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(statusLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <Label htmlFor="notes">Notes</Label>
                <Input
                  id="notes"
                  placeholder="Notes optionnelles..."
                  value={form.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                  disabled={isSaving}
                >
                  Annuler
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
                  {selectedPaiement ? "Mettre à jour" : "Créer"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* ── View dialog ── */}
        <Dialog open={isViewOpen} onOpenChange={(open) => { if (!open) setIsViewOpen(false) }}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Détails du paiement</DialogTitle>
              <DialogDescription>
                Informations complètes sur le paiement #{selectedPaiement?.numero_recu}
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

        {/* ── Delete dialog ── */}
        <Dialog open={isDeleteOpen} onOpenChange={(open) => { if (!open) setIsDeleteOpen(false) }}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Confirmer la suppression</DialogTitle>
              <DialogDescription>
                Êtes-vous sûr de vouloir supprimer ce paiement ? Cette action est irréversible.
              </DialogDescription>
            </DialogHeader>

            {paiementToDelete && (
              <div className="space-y-2">
                <p className="text-sm">
                  <strong>Élève:</strong> {paiementToDelete.nom_eleve}
                </p>
                <p className="text-sm">
                  <strong>Type:</strong> {paiementToDelete.nom_type_frais}
                </p>
                <p className="text-sm">
                  <strong>Montant:</strong> {formatMontant(paiementToDelete.montant_du)}
                </p>
              </div>
            )}

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsDeleteOpen(false)}
                disabled={isDeleting}
              >
                Annuler
              </Button>
              <Button
                variant="destructive"
                onClick={() => void handleDelete()}
                disabled={isDeleting}
              >
                {isDeleting && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
                Supprimer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}