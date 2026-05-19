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
} from "lucide-react"

import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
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

type TypeFrais = {
  id: number
  nom: string
  montant: number
  description: string
}

type TypeFraisForm = {
  nom: string
  montant: string
  description: string
}

const emptyForm: TypeFraisForm = {
  nom: "",
  montant: "",
  description: "",
}

function getList<T>(response: ApiList<T>) {
  return Array.isArray(response) ? response : response.results
}

export default function ComptableTypesFrais() {
  const [typesFrais, setTypesFrais] = useState<TypeFrais[]>([])
  const [search, setSearch] = useState("")
  const [selectedType, setSelectedType] = useState<TypeFrais | null>(null)
  const [form, setForm] = useState<TypeFraisForm>(emptyForm)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)

  const filteredTypes = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return typesFrais.filter((typeFrais) =>
      [typeFrais.nom, typeFrais.description]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(normalizedSearch))
    )
  }, [typesFrais, search])

  async function loadTypes() {
    setIsLoading(true)
    setError("")

    try {
      const response = await apiRequest<ApiList<TypeFrais>>("/paiements/types-frais/")
      setTypesFrais(getList(response))
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Chargement des types de frais impossible."
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadTypes()
  }, [])

  function updateField<K extends keyof TypeFraisForm>(field: K, value: TypeFraisForm[K]) {
    setForm((previous) => ({ ...previous, [field]: value }))
  }

  function resetForm() {
    setSelectedType(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(false)
  }

  function startCreate() {
    setSelectedType(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(true)
  }

  function startEdit(typeFrais: TypeFrais) {
    setSelectedType(typeFrais)
    setForm({
      nom: typeFrais.nom,
      montant: String(typeFrais.montant),
      description: typeFrais.description,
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
        montant: Number(form.montant),
        description: form.description.trim(),
      }

      if (selectedType) {
        await apiRequest<TypeFrais>(`/paiements/types-frais/${selectedType.id}/`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        })
        setSuccess("Type de frais modifié avec succès.")
      } else {
        await apiRequest<TypeFrais>("/paiements/types-frais/", {
          method: "POST",
          body: JSON.stringify(payload),
        })
        setSuccess("Type de frais créé avec succès.")
      }

      resetForm()
      await loadTypes()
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

  async function handleDelete(typeFrais: TypeFrais) {
    const confirmed = window.confirm(`Supprimer le type de frais ${typeFrais.nom} ?`)

    if (!confirmed) {
      return
    }

    setError("")
    setSuccess("")

    try {
      await apiRequest<null>(`/paiements/types-frais/${typeFrais.id}/`, {
        method: "DELETE",
      })
      setSuccess("Type de frais supprimé avec succès.")
      if (selectedType?.id === typeFrais.id) {
        resetForm()
      }
      await loadTypes()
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
        <SiteHeader title="Types de frais" />
        <main className="@container/main flex flex-1 flex-col gap-6 py-6">
          <section className="px-4 lg:px-6">
            <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Types de frais</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                  Définissez les frais scolaires et leurs montants.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="outline" onClick={() => void loadTypes()}>
                  <RefreshCwIcon className="size-4" />
                  Actualiser
                </Button>
                <Button onClick={startCreate}>
                  <PlusIcon className="size-4" />
                  Nouveau type
                </Button>
              </div>
            </div>
          </section>

          <section className="grid gap-4 px-4 lg:px-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>Liste des types de frais</CardTitle>
                    <CardDescription>
                      {filteredTypes.length} type{filteredTypes.length > 1 ? "s" : ""} de frais
                    </CardDescription>
                  </div>
                  <div className="relative w-full sm:max-w-xs">
                    <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      className="pl-9"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Rechercher par nom ou description"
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
                        <TableHead>Montant</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={4} className="h-28 text-center">
                            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                              <Loader2Icon className="size-4 animate-spin" />
                              Chargement des types de frais...
                            </span>
                          </TableCell>
                        </TableRow>
                      ) : filteredTypes.length ? (
                        filteredTypes.map((typeFrais) => (
                          <TableRow key={typeFrais.id}>
                            <TableCell>{typeFrais.nom}</TableCell>
                            <TableCell>{typeFrais.montant.toLocaleString("fr-FR")} FCFA</TableCell>
                            <TableCell>{typeFrais.description || "-"}</TableCell>
                            <TableCell>
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => startEdit(typeFrais)}
                                >
                                  <EditIcon className="size-4" />
                                  Modifier
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => void handleDelete(typeFrais)}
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
                          <TableCell colSpan={4} className="h-28 text-center">
                            Aucun type de frais trouvé.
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
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {selectedType ? (
                    <EditIcon className="size-4 text-primary" />
                  ) : (
                    <PlusIcon className="size-4 text-primary" />
                  )}
                  {selectedType ? "Modifier un type de frais" : "Nouveau type de frais"}
                </DialogTitle>
                <DialogDescription>
                  {selectedType
                    ? "Mettez à jour les informations du type de frais."
                    : "Ajoutez un nouveau type de frais pour le suivi des paiements."}
                </DialogDescription>
              </DialogHeader>
              <form className="grid gap-4" onSubmit={handleSubmit}>
                {error ? (
                  <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {error}
                  </p>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="typefrais-nom">Nom</Label>
                    <Input
                      id="typefrais-nom"
                      value={form.nom}
                      onChange={(event) => updateField("nom", event.target.value)}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="typefrais-montant">Montant</Label>
                    <Input
                      id="typefrais-montant"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.montant}
                      onChange={(event) => updateField("montant", event.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="typefrais-description">Description</Label>
                  <Input
                    id="typefrais-description"
                    value={form.description}
                    onChange={(event) => updateField("description", event.target.value)}
                  />
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={resetForm}>
                    <XIcon className="size-4" />
                    Annuler
                  </Button>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? (
                      <Loader2Icon className="size-4 animate-spin" />
                    ) : selectedType ? (
                      <EditIcon className="size-4" />
                    ) : (
                      <PlusIcon className="size-4" />
                    )}
                    {selectedType ? "Enregistrer" : "Créer"}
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
