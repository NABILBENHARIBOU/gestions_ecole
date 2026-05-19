import type { FormEvent } from "react"
import { useEffect, useMemo, useState } from "react"
import {
  BookOpenIcon,
  EditIcon,
  Loader2Icon,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { apiRequest } from "@/lib/auth"

type ApiList<T> = T[] | { results: T[] }

type Matiere = {
  id: number
  nom: string
  description: string
}

type Classe = {
  id: number
  nom: string
  niveau: string
}

type Cours = {
  id: number
  matiere: Matiere
  classe: Classe
  enseignant: number
  description_cours: string
  created_at: string
}

type CoursForm = {
  matiere_id: string
  classe_id: string
  description_cours: string
}

const emptyForm: CoursForm = {
  matiere_id: "",
  classe_id: "",
  description_cours: "",
}

function getList<T>(response: ApiList<T>) {
  return Array.isArray(response) ? response : response.results
}

export default function EnseignantCours() {
  const [cours, setCours] = useState<Cours[]>([])
  const [matieres, setMatieres] = useState<Matiere[]>([])
  const [classes, setClasses] = useState<Classe[]>([])
  const [search, setSearch] = useState("")
  const [selectedCours, setSelectedCours] = useState<Cours | null>(null)
  const [form, setForm] = useState<CoursForm>(emptyForm)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)

  const filteredCours = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    if (!normalizedSearch) {
      return cours
    }

    return cours.filter((cours) => {
      const fields = [
        cours.matiere.nom,
        cours.classe.nom,
        cours.description_cours,
      ]

      return fields.some((field) =>
        field.toLowerCase().includes(normalizedSearch)
      )
    })
  }, [cours, search])

  async function loadData() {
    setIsLoading(true)
    setError("")

    try {
      const [coursResponse, matieresResponse, classesResponse] = await Promise.all([
        apiRequest<ApiList<Cours>>("/enseignants/cours/"),
        apiRequest<ApiList<Matiere>>("/enseignants/matieres/"),
        apiRequest<ApiList<Classe>>("/eleves/classes/"),
      ])

      setCours(getList(coursResponse))
      setMatieres(getList(matieresResponse))
      setClasses(getList(classesResponse))
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Chargement des cours impossible."
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  function updateField<K extends keyof CoursForm>(field: K, value: CoursForm[K]) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function resetForm() {
    setSelectedCours(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(false)
  }

  function clearFormAfterSave() {
    setSelectedCours(null)
    setForm(emptyForm)
    setIsFormOpen(false)
  }

  function startCreate() {
    setSelectedCours(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(true)
  }

  function startEdit(cours: Cours) {
    setSelectedCours(cours)
    setError("")
    setSuccess("")
    setForm({
      matiere_id: String(cours.matiere.id),
      classe_id: String(cours.classe.id),
      description_cours: cours.description_cours,
    })
    setIsFormOpen(true)
  }

  function buildPayload() {
    return {
      matiere_id: Number(form.matiere_id),
      classe_id: Number(form.classe_id),
      description_cours: form.description_cours,
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setSuccess("")
    setIsSaving(true)

    try {
      if (selectedCours) {
        await apiRequest<Cours>(`/enseignants/cours/${selectedCours.id}/`, {
          method: "PATCH",
          body: JSON.stringify(buildPayload()),
        })
        setSuccess("Cours modifié avec succès.")
      } else {
        await apiRequest<Cours>("/enseignants/cours/", {
          method: "POST",
          body: JSON.stringify(buildPayload()),
        })
        setSuccess("Cours ajouté avec succès.")
      }

      clearFormAfterSave()
      await loadData()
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

  async function handleDelete(cours: Cours) {
    const confirmed = window.confirm(
      `Supprimer le cours ${cours.matiere.nom} - ${cours.classe.nom} ?`
    )

    if (!confirmed) {
      return
    }

    setError("")
    setSuccess("")

    try {
      await apiRequest<null>(`/enseignants/cours/${cours.id}/`, {
        method: "DELETE",
      })
      setSuccess("Cours supprimé avec succès.")

      if (selectedCours?.id === cours.id) {
        resetForm()
      }

      await loadData()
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
        <SiteHeader title="Mes cours" />
        <main className="@container/main flex flex-1 flex-col gap-6 py-6">
          <section className="px-4 lg:px-6">
            <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Gestion des cours</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                  Gérez vos cours, matières et classes assignées.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="outline" onClick={() => void loadData()}>
                  <RefreshCwIcon className="size-4" />
                  Actualiser
                </Button>
                <Button onClick={startCreate}>
                  <BookOpenIcon className="size-4" />
                  Ajouter un cours
                </Button>
              </div>
            </div>
          </section>

          <section className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>Mes cours</CardTitle>
                    <CardDescription>
                      {filteredCours.length} cours affichés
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
                        <TableHead>Matière</TableHead>
                        <TableHead>Classe</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center">
                            <Loader2Icon className="mx-auto size-4 animate-spin" />
                          </TableCell>
                        </TableRow>
                      ) : filteredCours.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-muted-foreground">
                            Aucun cours trouvé
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredCours.map((cours) => (
                          <TableRow key={cours.id}>
                            <TableCell className="font-medium">
                              {cours.matiere.nom}
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">{cours.classe.nom}</Badge>
                            </TableCell>
                            <TableCell className="max-w-xs truncate">
                              {cours.description_cours || "-"}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => startEdit(cours)}
                                >
                                  <EditIcon className="size-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => void handleDelete(cours)}
                                >
                                  <Trash2Icon className="size-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </section>

          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {selectedCours ? "Modifier le cours" : "Ajouter un cours"}
                </DialogTitle>
                <DialogDescription>
                  {selectedCours
                    ? "Modifiez les informations du cours."
                    : "Ajoutez un nouveau cours à votre planning."}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="matiere">Matière</Label>
                    <Select
                      value={form.matiere_id}
                      onValueChange={(value) => updateField("matiere_id", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez une matière" />
                      </SelectTrigger>
                      <SelectContent>
                        {matieres.map((matiere) => (
                          <SelectItem key={matiere.id} value={String(matiere.id)}>
                            {matiere.nom}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="classe">Classe</Label>
                    <Select
                      value={form.classe_id}
                      onValueChange={(value) => updateField("classe_id", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez une classe" />
                      </SelectTrigger>
                      <SelectContent>
                        {classes.map((classe) => (
                          <SelectItem key={classe.id} value={String(classe.id)}>
                            {classe.nom}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="description">Description du cours</Label>
                    <Input
                      id="description"
                      value={form.description_cours}
                      onChange={(event) => updateField("description_cours", event.target.value)}
                      placeholder="Description optionnelle"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={resetForm}>
                    <XIcon className="size-4" />
                    Annuler
                  </Button>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? (
                      <Loader2Icon className="size-4 animate-spin" />
                    ) : null}
                    {selectedCours ? "Modifier" : "Ajouter"}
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