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

type Matiere = { id: number; nom: string; code: string }
type Classe = { id: number; nom: string; niveau: string }
type AnneeScolaire = { id: number; nom: string }
type Enseignant = {
  id: number
  utilisateur: { first_name: string; last_name: string }
  matricule: string
}

type CoursListItem = {
  id: number
  titre: string
  nom_matiere: string
  nom_enseignant: string
  nom_classe: string
  date: string
  heure_debut: string
  heure_fin: string
  salle: string
  statut: "planifie" | "en_cours" | "termine" | "annule"
}

type CoursDetail = {
  id: number
  titre: string
  description: string
  matiere: number
  enseignant: number
  classe: number
  annee_scolaire: number
  date: string
  heure_debut: string
  heure_fin: string
  salle: string
  statut: "planifie" | "en_cours" | "termine" | "annule"
  objectifs: string
  contenu: string
  devoirs: string
}

type CoursForm = {
  titre: string
  description: string
  matiere: string
  enseignant: string
  classe: string
  annee_scolaire: string
  date: string
  heure_debut: string
  heure_fin: string
  salle: string
  statut: "planifie" | "en_cours" | "termine" | "annule"
  objectifs: string
  contenu: string
  devoirs: string
}

const emptyForm: CoursForm = {
  titre: "",
  description: "",
  matiere: "",
  enseignant: "",
  classe: "",
  annee_scolaire: "",
  date: "",
  heure_debut: "",
  heure_fin: "",
  salle: "",
  statut: "planifie",
  objectifs: "",
  contenu: "",
  devoirs: "",
}

function getList<T>(response: ApiList<T>) {
  return Array.isArray(response) ? response : response.results
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("fr-FR").format(new Date(date))
}

function formatStatus(statut: CoursListItem["statut"]) {
  if (statut === "en_cours") return "En cours"
  if (statut === "termine") return "Termine"
  if (statut === "annule") return "Annule"
  return "Planifie"
}

export default function AdminCours() {
  const [cours, setCours] = useState<CoursListItem[]>([])
  const [matieres, setMatieres] = useState<Matiere[]>([])
  const [enseignants, setEnseignants] = useState<Enseignant[]>([])
  const [classes, setClasses] = useState<Classe[]>([])
  const [annees, setAnnees] = useState<AnneeScolaire[]>([])
  const [search, setSearch] = useState("")
  const [selectedCoursId, setSelectedCoursId] = useState<number | null>(null)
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

    return cours.filter((item) =>
      [item.titre, item.nom_matiere, item.nom_enseignant, item.nom_classe, item.salle]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch)
    )
  }, [cours, search])

  async function loadData() {
    setIsLoading(true)
    setError("")

    try {
      const [coursResponse, matieresResponse, enseignantsResponse, classesResponse, anneesResponse] =
        await Promise.all([
          apiRequest<ApiList<CoursListItem>>("/enseignants/cours/"),
          apiRequest<ApiList<Matiere>>("/enseignants/matieres/"),
          apiRequest<ApiList<Enseignant>>("/enseignants/liste/"),
          apiRequest<ApiList<Classe>>("/eleves/classes/"),
          apiRequest<ApiList<AnneeScolaire>>("/eleves/annees/"),
        ])

      setCours(getList(coursResponse))
      setMatieres(getList(matieresResponse))
      setEnseignants(getList(enseignantsResponse))
      setClasses(getList(classesResponse))
      setAnnees(getList(anneesResponse))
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

  function resetForm() {
    setSelectedCoursId(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(false)
  }

  function updateField<K extends keyof CoursForm>(field: K, value: CoursForm[K]) {
    setForm((previous) => ({ ...previous, [field]: value }))
  }

  function startCreate() {
    setSelectedCoursId(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(true)
  }

  async function startEdit(coursId: number) {
    setError("")
    setSuccess("")
    try {
      const detail = await apiRequest<CoursDetail>(`/enseignants/cours/${coursId}/`)
      setSelectedCoursId(coursId)
      setForm({
        titre: detail.titre ?? "",
        description: detail.description ?? "",
        matiere: String(detail.matiere),
        enseignant: String(detail.enseignant),
        classe: String(detail.classe),
        annee_scolaire: String(detail.annee_scolaire),
        date: detail.date ?? "",
        heure_debut: detail.heure_debut ?? "",
        heure_fin: detail.heure_fin ?? "",
        salle: detail.salle ?? "",
        statut: detail.statut ?? "planifie",
        objectifs: detail.objectifs ?? "",
        contenu: detail.contenu ?? "",
        devoirs: detail.devoirs ?? "",
      })
      setIsFormOpen(true)
    } catch (editError) {
      setError(
        editError instanceof Error
          ? editError.message
          : "Chargement du cours impossible."
      )
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSaving(true)
    setError("")
    setSuccess("")

    try {
      const payload = {
        titre: form.titre.trim(),
        description: form.description.trim(),
        matiere: Number(form.matiere),
        enseignant: Number(form.enseignant),
        classe: Number(form.classe),
        annee_scolaire: Number(form.annee_scolaire),
        date: form.date,
        heure_debut: form.heure_debut,
        heure_fin: form.heure_fin,
        salle: form.salle.trim(),
        statut: form.statut,
        objectifs: form.objectifs.trim(),
        contenu: form.contenu.trim(),
        devoirs: form.devoirs.trim(),
      }

      if (selectedCoursId) {
        await apiRequest<CoursDetail>(`/enseignants/cours/${selectedCoursId}/`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        })
        setSuccess("Cours modifie avec succes.")
      } else {
        await apiRequest<CoursDetail>("/enseignants/cours/", {
          method: "POST",
          body: JSON.stringify(payload),
        })
        setSuccess("Cours ajoute avec succes.")
      }

      setIsFormOpen(false)
      setSelectedCoursId(null)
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

  async function handleDelete(coursItem: CoursListItem) {
    const confirmed = window.confirm(`Supprimer le cours "${coursItem.titre}" ?`)
    if (!confirmed) {
      return
    }

    setError("")
    setSuccess("")

    try {
      await apiRequest<null>(`/enseignants/cours/${coursItem.id}/`, {
        method: "DELETE",
      })
      setSuccess("Cours supprime avec succes.")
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
        <SiteHeader title="Gestion des cours" />
        <main className="@container/main flex flex-1 flex-col gap-6 py-6">
          <section className="px-4 lg:px-6">
            <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Cours planifies</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                  Gere les cours, les enseignants affectes et les classes
                  concernees.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="outline" onClick={() => void loadData()}>
                  <RefreshCwIcon className="size-4" />
                  Actualiser
                </Button>
                <Button onClick={startCreate}>
                  <PlusIcon className="size-4" />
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
                    <CardTitle>Liste des cours</CardTitle>
                    <CardDescription>
                      {filteredCours.length} cours affiche
                      {filteredCours.length > 1 ? "s" : ""}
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
                        <TableHead>Titre</TableHead>
                        <TableHead>Matiere</TableHead>
                        <TableHead>Enseignant</TableHead>
                        <TableHead>Classe</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Horaire</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={8} className="h-28 text-center">
                            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                              <Loader2Icon className="size-4 animate-spin" />
                              Chargement des cours...
                            </span>
                          </TableCell>
                        </TableRow>
                      ) : filteredCours.length ? (
                        filteredCours.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>
                              <div className="font-medium">{item.titre}</div>
                              <div className="text-xs text-muted-foreground">
                                {item.salle || "Salle non renseignee"}
                              </div>
                            </TableCell>
                            <TableCell>{item.nom_matiere}</TableCell>
                            <TableCell>{item.nom_enseignant}</TableCell>
                            <TableCell>{item.nom_classe}</TableCell>
                            <TableCell>{formatDate(item.date)}</TableCell>
                            <TableCell>
                              {item.heure_debut} - {item.heure_fin}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{formatStatus(item.statut)}</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => void startEdit(item.id)}
                                >
                                  <EditIcon className="size-4" />
                                  Modifier
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => void handleDelete(item)}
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
                          <TableCell colSpan={8} className="h-28 text-center">
                            Aucun cours trouve.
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
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>
                  {selectedCoursId ? "Modifier le cours" : "Ajouter un cours"}
                </DialogTitle>
                <DialogDescription>
                  Renseignez les informations pedagogiques et de planification.
                </DialogDescription>
              </DialogHeader>
              <form className="grid gap-4" onSubmit={handleSubmit}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="cours-titre">Titre</Label>
                    <Input
                      id="cours-titre"
                      value={form.titre}
                      onChange={(event) => updateField("titre", event.target.value)}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="cours-salle">Salle</Label>
                    <Input
                      id="cours-salle"
                      value={form.salle}
                      onChange={(event) => updateField("salle", event.target.value)}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="grid gap-2">
                    <Label>Matiere</Label>
                    <Select
                      value={form.matiere}
                      onValueChange={(value) => updateField("matiere", value)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choisir" />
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
                    <Label>Enseignant</Label>
                    <Select
                      value={form.enseignant}
                      onValueChange={(value) => updateField("enseignant", value)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choisir" />
                      </SelectTrigger>
                      <SelectContent>
                        {enseignants.map((enseignant) => (
                          <SelectItem key={enseignant.id} value={String(enseignant.id)}>
                            {`${enseignant.utilisateur.first_name} ${enseignant.utilisateur.last_name}`.trim() ||
                              enseignant.matricule}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Classe</Label>
                    <Select
                      value={form.classe}
                      onValueChange={(value) => updateField("classe", value)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choisir" />
                      </SelectTrigger>
                      <SelectContent>
                        {classes.map((classe) => (
                          <SelectItem key={classe.id} value={String(classe.id)}>
                            {classe.nom} - {classe.niveau}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Annee</Label>
                    <Select
                      value={form.annee_scolaire}
                      onValueChange={(value) =>
                        updateField("annee_scolaire", value)
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choisir" />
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
                </div>

                <div className="grid gap-4 sm:grid-cols-4">
                  <div className="grid gap-2">
                    <Label htmlFor="cours-date">Date</Label>
                    <Input
                      id="cours-date"
                      type="date"
                      value={form.date}
                      onChange={(event) => updateField("date", event.target.value)}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="cours-debut">Debut</Label>
                    <Input
                      id="cours-debut"
                      type="time"
                      value={form.heure_debut}
                      onChange={(event) =>
                        updateField("heure_debut", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="cours-fin">Fin</Label>
                    <Input
                      id="cours-fin"
                      type="time"
                      value={form.heure_fin}
                      onChange={(event) => updateField("heure_fin", event.target.value)}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Statut</Label>
                    <Select
                      value={form.statut}
                      onValueChange={(value) =>
                        updateField(
                          "statut",
                          value as CoursForm["statut"]
                        )
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="planifie">Planifie</SelectItem>
                        <SelectItem value="en_cours">En cours</SelectItem>
                        <SelectItem value="termine">Termine</SelectItem>
                        <SelectItem value="annule">Annule</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="cours-description">Description</Label>
                  <Input
                    id="cours-description"
                    value={form.description}
                    onChange={(event) => updateField("description", event.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="cours-objectifs">Objectifs</Label>
                  <Input
                    id="cours-objectifs"
                    value={form.objectifs}
                    onChange={(event) => updateField("objectifs", event.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="cours-contenu">Contenu</Label>
                  <Input
                    id="cours-contenu"
                    value={form.contenu}
                    onChange={(event) => updateField("contenu", event.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="cours-devoirs">Devoirs</Label>
                  <Input
                    id="cours-devoirs"
                    value={form.devoirs}
                    onChange={(event) => updateField("devoirs", event.target.value)}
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
                    ) : selectedCoursId ? (
                      <EditIcon className="size-4" />
                    ) : (
                      <PlusIcon className="size-4" />
                    )}
                    {selectedCoursId ? "Enregistrer" : "Ajouter"}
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
