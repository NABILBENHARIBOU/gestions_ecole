import type { FormEvent } from "react"
import { useEffect, useMemo, useState } from "react"
import {
  CheckCircle2Icon,
  EditIcon,
  Loader2Icon,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
  Trash2Icon,
  XIcon,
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

type ApiList<T> = T[] | { results: T[] }

type AnneeScolaire = {
  id: number
  nom: string
  date_debut: string
  date_fin: string
  active: boolean
}

type AnneeForm = {
  nom: string
  date_debut: string
  date_fin: string
  active: boolean
}

const emptyForm: AnneeForm = {
  nom: "",
  date_debut: "",
  date_fin: "",
  active: false,
}

function getList<T>(response: ApiList<T>) {
  return Array.isArray(response) ? response : response.results
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("fr-FR").format(new Date(date))
}

export default function AdminAnneesScolaires() {
  const [annees, setAnnees] = useState<AnneeScolaire[]>([])
  const [search, setSearch] = useState("")
  const [selectedAnnee, setSelectedAnnee] = useState<AnneeScolaire | null>(null)
  const [form, setForm] = useState<AnneeForm>(emptyForm)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)

  const filteredAnnees = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    if (!normalizedSearch) {
      return annees
    }

    return annees.filter((annee) =>
      annee.nom.toLowerCase().includes(normalizedSearch)
    )
  }, [annees, search])

  async function loadAnnees() {
    setIsLoading(true)
    setError("")

    try {
      const response = await apiRequest<ApiList<AnneeScolaire>>("/eleves/annees/")
      setAnnees(getList(response))
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Chargement des annees scolaires impossible."
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadAnnees()
  }, [])

  function resetForm() {
    setSelectedAnnee(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(false)
  }

  function updateField<K extends keyof AnneeForm>(field: K, value: AnneeForm[K]) {
    setForm((previous) => ({ ...previous, [field]: value }))
  }

  function startCreate() {
    setSelectedAnnee(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(true)
  }

  function startEdit(annee: AnneeScolaire) {
    setSelectedAnnee(annee)
    setForm({
      nom: annee.nom,
      date_debut: annee.date_debut,
      date_fin: annee.date_fin,
      active: annee.active,
    })
    setError("")
    setSuccess("")
    setIsFormOpen(true)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setSuccess("")
    setIsSaving(true)

    try {
      const payload = {
        nom: form.nom.trim(),
        date_debut: form.date_debut,
        date_fin: form.date_fin,
        active: form.active,
      }

      if (selectedAnnee) {
        await apiRequest<AnneeScolaire>(`/eleves/annees/${selectedAnnee.id}/`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        })
        setSuccess("Annee scolaire modifiee avec succes.")
      } else {
        await apiRequest<AnneeScolaire>("/eleves/annees/", {
          method: "POST",
          body: JSON.stringify(payload),
        })
        setSuccess("Annee scolaire ajoutee avec succes.")
      }

      setSelectedAnnee(null)
      setForm(emptyForm)
      setIsFormOpen(false)
      await loadAnnees()
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Enregistrement impossible."
      )
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(annee: AnneeScolaire) {
    const confirmed = window.confirm(`Supprimer l'annee scolaire ${annee.nom} ?`)
    if (!confirmed) {
      return
    }

    setError("")
    setSuccess("")

    try {
      await apiRequest<null>(`/eleves/annees/${annee.id}/`, { method: "DELETE" })
      setSuccess("Annee scolaire supprimee avec succes.")
      await loadAnnees()
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Suppression impossible."
      )
    }
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <SiteHeader title="Gestion des annees scolaires" />
        <main className="@container/main flex flex-1 flex-col gap-6 py-6">
          <section className="px-4 lg:px-6">
            <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Annees scolaires</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                  Creez, modifiez et activez les periodes scolaires de
                  l'etablissement.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="outline" onClick={() => void loadAnnees()}>
                  <RefreshCwIcon className="size-4" />
                  Actualiser
                </Button>
                <Button onClick={startCreate}>
                  <PlusIcon className="size-4" />
                  Ajouter une annee
                </Button>
              </div>
            </div>
          </section>

          <section className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>Liste des annees scolaires</CardTitle>
                    <CardDescription>
                      {filteredAnnees.length} annee
                      {filteredAnnees.length > 1 ? "s" : ""} affichee
                      {filteredAnnees.length > 1 ? "s" : ""}
                    </CardDescription>
                  </div>
                  <div className="relative w-full sm:max-w-xs">
                    <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      className="pl-9"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Rechercher..."
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {error ? (
                  <p className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {error}
                  </p>
                ) : null}
                {success ? (
                  <p className="mb-4 rounded-md border border-primary/20 bg-primary/10 px-3 py-2 text-sm text-primary">
                    {success}
                  </p>
                ) : null}

                <div className="overflow-hidden rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nom</TableHead>
                        <TableHead>Date debut</TableHead>
                        <TableHead>Date fin</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={5} className="h-28 text-center">
                            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                              <Loader2Icon className="size-4 animate-spin" />
                              Chargement des annees...
                            </span>
                          </TableCell>
                        </TableRow>
                      ) : filteredAnnees.length ? (
                        filteredAnnees.map((annee) => (
                          <TableRow key={annee.id}>
                            <TableCell className="font-medium">{annee.nom}</TableCell>
                            <TableCell>{formatDate(annee.date_debut)}</TableCell>
                            <TableCell>{formatDate(annee.date_fin)}</TableCell>
                            <TableCell>
                              {annee.active ? (
                                <Badge>
                                  <CheckCircle2Icon className="size-3.5" />
                                  Active
                                </Badge>
                              ) : (
                                <Badge variant="outline">Inactive</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => startEdit(annee)}
                                >
                                  <EditIcon className="size-4" />
                                  Modifier
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => void handleDelete(annee)}
                                >
                                  <Trash2Icon className="size-4" />
                                  Supprimer
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={5} className="h-28 text-center">
                            Aucune annee scolaire trouvee.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </section>

          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {selectedAnnee
                    ? "Modifier l'annee scolaire"
                    : "Ajouter une annee scolaire"}
                </DialogTitle>
                <DialogDescription>
                  Renseignez la periode et le statut de l'annee scolaire.
                </DialogDescription>
              </DialogHeader>
              <form className="grid gap-4" onSubmit={handleSubmit}>
                <div className="grid gap-2">
                  <Label htmlFor="annee-nom">Nom</Label>
                  <Input
                    id="annee-nom"
                    value={form.nom}
                    onChange={(event) => updateField("nom", event.target.value)}
                    placeholder="Ex: 2025-2026"
                    required
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="annee-date-debut">Date debut</Label>
                    <Input
                      id="annee-date-debut"
                      type="date"
                      value={form.date_debut}
                      onChange={(event) =>
                        updateField("date_debut", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="annee-date-fin">Date fin</Label>
                    <Input
                      id="annee-date-fin"
                      type="date"
                      value={form.date_fin}
                      onChange={(event) => updateField("date_fin", event.target.value)}
                      required
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(event) => updateField("active", event.target.checked)}
                  />
                  Marquer comme annee active
                </label>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={resetForm}>
                    <XIcon className="size-4" />
                    Annuler
                  </Button>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? (
                      <Loader2Icon className="size-4 animate-spin" />
                    ) : (
                      <PlusIcon className="size-4" />
                    )}
                    {selectedAnnee ? "Enregistrer" : "Ajouter"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
