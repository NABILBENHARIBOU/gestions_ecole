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

type ApiList<T> = T[] | { results: T[] }

type AnneeScolaire = {
  id: number
  nom: string
  active: boolean
}

type Classe = {
  id: number
  nom: string
  niveau: string
  annee_scolaire: number
  capacite: number
  nombre_eleves?: number
}

type ClasseForm = {
  nom: string
  niveau: string
  annee_scolaire: string
  capacite: string
}

const emptyForm: ClasseForm = {
  nom: "",
  niveau: "",
  annee_scolaire: "",
  capacite: "30",
}

function getList<T>(response: ApiList<T>) {
  return Array.isArray(response) ? response : response.results
}

export default function AdminClasses() {
  const [classes, setClasses] = useState<Classe[]>([])
  const [annees, setAnnees] = useState<AnneeScolaire[]>([])
  const [search, setSearch] = useState("")
  const [selectedClasse, setSelectedClasse] = useState<Classe | null>(null)
  const [form, setForm] = useState<ClasseForm>(emptyForm)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)

  const anneesById = useMemo(
    () =>
      Object.fromEntries(annees.map((annee) => [annee.id, annee.nom])) as Record<
        number,
        string
      >,
    [annees]
  )

  const filteredClasses = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    if (!normalizedSearch) {
      return classes
    }

    return classes.filter((classe) =>
      [classe.nom, classe.niveau, anneesById[classe.annee_scolaire] ?? ""].some(
        (field) => field.toLowerCase().includes(normalizedSearch)
      )
    )
  }, [classes, search, anneesById])

  async function loadData() {
    setIsLoading(true)
    setError("")

    try {
      const [classesResponse, anneesResponse] = await Promise.all([
        apiRequest<ApiList<Classe>>("/eleves/classes/"),
        apiRequest<ApiList<AnneeScolaire>>("/eleves/annees/"),
      ])

      setClasses(getList(classesResponse))
      setAnnees(getList(anneesResponse))
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Chargement des classes impossible."
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  function resetForm() {
    setSelectedClasse(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(false)
  }

  function startCreate() {
    setSelectedClasse(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(true)
  }

  function startEdit(classe: Classe) {
    setSelectedClasse(classe)
    setForm({
      nom: classe.nom,
      niveau: classe.niveau,
      annee_scolaire: String(classe.annee_scolaire),
      capacite: String(classe.capacite),
    })
    setError("")
    setSuccess("")
    setIsFormOpen(true)
  }

  function updateField<K extends keyof ClasseForm>(field: K, value: ClasseForm[K]) {
    setForm((previous) => ({ ...previous, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSaving(true)
    setError("")
    setSuccess("")

    try {
      const payload = {
        nom: form.nom.trim(),
        niveau: form.niveau.trim(),
        annee_scolaire: Number(form.annee_scolaire),
        capacite: Number(form.capacite),
      }

      if (selectedClasse) {
        await apiRequest<Classe>(`/eleves/classes/${selectedClasse.id}/`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        })
        setSuccess("Classe modifiee avec succes.")
      } else {
        await apiRequest<Classe>("/eleves/classes/", {
          method: "POST",
          body: JSON.stringify(payload),
        })
        setSuccess("Classe ajoutee avec succes.")
      }

      setIsFormOpen(false)
      setSelectedClasse(null)
      setForm(emptyForm)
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

  async function handleDelete(classe: Classe) {
    const confirmed = window.confirm(`Supprimer la classe ${classe.nom} ?`)
    if (!confirmed) {
      return
    }

    setError("")
    setSuccess("")

    try {
      await apiRequest<null>(`/eleves/classes/${classe.id}/`, { method: "DELETE" })
      setSuccess("Classe supprimee avec succes.")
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
        <SiteHeader title="Gestion des classes" />
        <main className="@container/main flex flex-1 flex-col gap-6 py-6">
          <section className="px-4 lg:px-6">
            <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Classes de l'etablissement</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                  Creez, modifiez et organisez les classes par niveau et annee
                  scolaire.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="outline" onClick={() => void loadData()}>
                  <RefreshCwIcon className="size-4" />
                  Actualiser
                </Button>
                <Button onClick={startCreate}>
                  <PlusIcon className="size-4" />
                  Ajouter une classe
                </Button>
              </div>
            </div>
          </section>

          <section className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>Liste des classes</CardTitle>
                    <CardDescription>
                      {filteredClasses.length} classe
                      {filteredClasses.length > 1 ? "s" : ""} affichee
                      {filteredClasses.length > 1 ? "s" : ""}
                    </CardDescription>
                  </div>
                  <div className="relative w-full sm:max-w-xs">
                    <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      className="pl-9"
                      placeholder="Rechercher..."
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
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
                        <TableHead>Niveau</TableHead>
                        <TableHead>Annee scolaire</TableHead>
                        <TableHead>Capacite</TableHead>
                        <TableHead>Inscrits</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={6} className="h-28 text-center">
                            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                              <Loader2Icon className="size-4 animate-spin" />
                              Chargement des classes...
                            </span>
                          </TableCell>
                        </TableRow>
                      ) : filteredClasses.length ? (
                        filteredClasses.map((classe) => (
                          <TableRow key={classe.id}>
                            <TableCell className="font-medium">{classe.nom}</TableCell>
                            <TableCell>{classe.niveau}</TableCell>
                            <TableCell>
                              {anneesById[classe.annee_scolaire] ?? "-"}
                            </TableCell>
                            <TableCell>{classe.capacite}</TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {classe.nombre_eleves ?? 0}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => startEdit(classe)}
                                >
                                  <EditIcon className="size-4" />
                                  Modifier
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => void handleDelete(classe)}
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
                          <TableCell colSpan={6} className="h-28 text-center">
                            Aucune classe trouvee.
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
                  {selectedClasse ? "Modifier la classe" : "Ajouter une classe"}
                </DialogTitle>
                <DialogDescription>
                  Definissez les informations de base de la classe.
                </DialogDescription>
              </DialogHeader>
              <form className="grid gap-4" onSubmit={handleSubmit}>
                <div className="grid gap-2">
                  <Label htmlFor="classe-nom">Nom</Label>
                  <Input
                    id="classe-nom"
                    value={form.nom}
                    onChange={(event) => updateField("nom", event.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="classe-niveau">Niveau</Label>
                  <Input
                    id="classe-niveau"
                    value={form.niveau}
                    onChange={(event) => updateField("niveau", event.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="classe-annee">Annee scolaire</Label>
                  <Select
                    value={form.annee_scolaire}
                    onValueChange={(value) => updateField("annee_scolaire", value)}
                  >
                    <SelectTrigger id="classe-annee" className="w-full">
                      <SelectValue placeholder="Selectionner une annee" />
                    </SelectTrigger>
                    <SelectContent>
                      {annees.map((annee) => (
                        <SelectItem key={annee.id} value={String(annee.id)}>
                          {annee.nom} {annee.active ? "(active)" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="classe-capacite">Capacite</Label>
                  <Input
                    id="classe-capacite"
                    type="number"
                    min={1}
                    value={form.capacite}
                    onChange={(event) => updateField("capacite", event.target.value)}
                    required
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
                    {selectedClasse ? "Enregistrer" : "Ajouter"}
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
