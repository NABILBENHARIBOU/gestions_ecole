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

type Matiere = {
  id: number
  nom: string
  code: string
  coefficient: number
  description: string
  nombre_cours?: number
}

type MatiereForm = {
  nom: string
  code: string
  coefficient: string
  description: string
}

const emptyForm: MatiereForm = {
  nom: "",
  code: "",
  coefficient: "1",
  description: "",
}

function getList<T>(response: ApiList<T>) {
  return Array.isArray(response) ? response : response.results
}

export default function AdminMatieres() {
  const [matieres, setMatieres] = useState<Matiere[]>([])
  const [search, setSearch] = useState("")
  const [selectedMatiere, setSelectedMatiere] = useState<Matiere | null>(null)
  const [form, setForm] = useState<MatiereForm>(emptyForm)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)

  const filteredMatieres = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    if (!normalizedSearch) {
      return matieres
    }

    return matieres.filter((matiere) =>
      [matiere.nom, matiere.code, matiere.description]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch)
    )
  }, [matieres, search])

  async function loadMatieres() {
    setIsLoading(true)
    setError("")
    try {
      const response = await apiRequest<ApiList<Matiere>>("/enseignants/matieres/")
      setMatieres(getList(response))
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Chargement des matieres impossible."
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadMatieres()
  }, [])

  function updateField<K extends keyof MatiereForm>(
    field: K,
    value: MatiereForm[K]
  ) {
    setForm((previous) => ({ ...previous, [field]: value }))
  }

  function resetForm() {
    setSelectedMatiere(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(false)
  }

  function startCreate() {
    setSelectedMatiere(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(true)
  }

  function startEdit(matiere: Matiere) {
    setSelectedMatiere(matiere)
    setForm({
      nom: matiere.nom,
      code: matiere.code,
      coefficient: String(matiere.coefficient),
      description: matiere.description ?? "",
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
        code: form.code.trim(),
        coefficient: Number(form.coefficient),
        description: form.description.trim(),
      }

      if (selectedMatiere) {
        await apiRequest<Matiere>(`/enseignants/matieres/${selectedMatiere.id}/`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        })
        setSuccess("Matiere modifiee avec succes.")
      } else {
        await apiRequest<Matiere>("/enseignants/matieres/", {
          method: "POST",
          body: JSON.stringify(payload),
        })
        setSuccess("Matiere ajoutee avec succes.")
      }

      setSelectedMatiere(null)
      setForm(emptyForm)
      setIsFormOpen(false)
      await loadMatieres()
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

  async function handleDelete(matiere: Matiere) {
    const confirmed = window.confirm(`Supprimer la matiere ${matiere.nom} ?`)
    if (!confirmed) {
      return
    }

    setError("")
    setSuccess("")

    try {
      await apiRequest<null>(`/enseignants/matieres/${matiere.id}/`, {
        method: "DELETE",
      })
      setSuccess("Matiere supprimee avec succes.")
      await loadMatieres()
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
        <SiteHeader title="Gestion des matieres" />
        <main className="@container/main flex flex-1 flex-col gap-6 py-6">
          <section className="px-4 lg:px-6">
            <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Matieres enseignees</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                  Creez et maintenez le referentiel des matieres pedagogiques.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="outline" onClick={() => void loadMatieres()}>
                  <RefreshCwIcon className="size-4" />
                  Actualiser
                </Button>
                <Button onClick={startCreate}>
                  <PlusIcon className="size-4" />
                  Ajouter une matiere
                </Button>
              </div>
            </div>
          </section>

          <section className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>Liste des matieres</CardTitle>
                    <CardDescription>
                      {filteredMatieres.length} matiere
                      {filteredMatieres.length > 1 ? "s" : ""} affichee
                      {filteredMatieres.length > 1 ? "s" : ""}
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
                        <TableHead>Matiere</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Coefficient</TableHead>
                        <TableHead>Cours lies</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={5} className="h-28 text-center">
                            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                              <Loader2Icon className="size-4 animate-spin" />
                              Chargement des matieres...
                            </span>
                          </TableCell>
                        </TableRow>
                      ) : filteredMatieres.length ? (
                        filteredMatieres.map((matiere) => (
                          <TableRow key={matiere.id}>
                            <TableCell>
                              <div className="font-medium">{matiere.nom}</div>
                              <div className="text-xs text-muted-foreground">
                                {matiere.description || "-"}
                              </div>
                            </TableCell>
                            <TableCell>{matiere.code}</TableCell>
                            <TableCell>{matiere.coefficient}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{matiere.nombre_cours ?? 0}</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => startEdit(matiere)}
                                >
                                  <EditIcon className="size-4" />
                                  Modifier
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => void handleDelete(matiere)}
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
                            Aucune matiere trouvee.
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
                  {selectedMatiere ? "Modifier la matiere" : "Ajouter une matiere"}
                </DialogTitle>
                <DialogDescription>
                  Definissez les informations de la matiere.
                </DialogDescription>
              </DialogHeader>
              <form className="grid gap-4" onSubmit={handleSubmit}>
                <div className="grid gap-2">
                  <Label htmlFor="matiere-nom">Nom</Label>
                  <Input
                    id="matiere-nom"
                    value={form.nom}
                    onChange={(event) => updateField("nom", event.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="matiere-code">Code</Label>
                    <Input
                      id="matiere-code"
                      value={form.code}
                      onChange={(event) => updateField("code", event.target.value)}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="matiere-coef">Coefficient</Label>
                    <Input
                      id="matiere-coef"
                      type="number"
                      min={1}
                      value={form.coefficient}
                      onChange={(event) =>
                        updateField("coefficient", event.target.value)
                      }
                      required
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="matiere-description">Description</Label>
                  <Input
                    id="matiere-description"
                    value={form.description}
                    onChange={(event) =>
                      updateField("description", event.target.value)
                    }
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
                    ) : (
                      <PlusIcon className="size-4" />
                    )}
                    {selectedMatiere ? "Enregistrer" : "Ajouter"}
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
