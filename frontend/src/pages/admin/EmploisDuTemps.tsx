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

type Creneau = {
  id: number
  classe: number
  enseignant: number
  matiere: number
  annee_scolaire: number
  jour: number
  jour_libelle: string
  heure_debut: string
  heure_fin: string
  salle: string
  nom_matiere: string
  nom_enseignant: string
  nom_classe: string
}

type Classe = { id: number; nom: string; niveau: string }
type Matiere = { id: number; nom: string }
type AnneeScolaire = { id: number; nom: string }
type Enseignant = {
  id: number
  utilisateur: { first_name: string; last_name: string }
  matricule: string
}
type EnseignantCompte = { id: number }

type CreneauForm = {
  classe: string
  enseignant: string
  matiere: string
  annee_scolaire: string
  jour: string
  heure_debut: string
  heure_fin: string
  salle: string
}

const emptyForm: CreneauForm = {
  classe: "",
  enseignant: "",
  matiere: "",
  annee_scolaire: "",
  jour: "",
  heure_debut: "",
  heure_fin: "",
  salle: "",
}

const jours = [
  { value: "0", label: "Lundi" },
  { value: "1", label: "Mardi" },
  { value: "2", label: "Mercredi" },
  { value: "3", label: "Jeudi" },
  { value: "4", label: "Vendredi" },
  { value: "5", label: "Samedi" },
]

function getList<T>(response: ApiList<T>) {
  return Array.isArray(response) ? response : response.results
}

export default function AdminEmploisDuTemps() {
  const [creneaux, setCreneaux] = useState<Creneau[]>([])
  const [classes, setClasses] = useState<Classe[]>([])
  const [enseignants, setEnseignants] = useState<Enseignant[]>([])
  const [matieres, setMatieres] = useState<Matiere[]>([])
  const [annees, setAnnees] = useState<AnneeScolaire[]>([])
  const [teacherAccountsCount, setTeacherAccountsCount] = useState(0)
  const [search, setSearch] = useState("")
  const [teacherFilter, setTeacherFilter] = useState("all")
  const [classFilter, setClassFilter] = useState("all")
  const [yearFilter, setYearFilter] = useState("all")
  const [dayFilter, setDayFilter] = useState("all")
  const [selectedCreneau, setSelectedCreneau] = useState<Creneau | null>(null)
  const [form, setForm] = useState<CreneauForm>(emptyForm)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [viewMode, setViewMode] = useState<"table" | "week">("table")

  const filteredCreneaux = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return creneaux.filter((c) =>
      (teacherFilter === "all" || String(c.enseignant) === teacherFilter) &&
      (classFilter === "all" || String(c.classe) === classFilter) &&
      (yearFilter === "all" || String(c.annee_scolaire) === yearFilter) &&
      (dayFilter === "all" || String(c.jour) === dayFilter) &&
      (!normalizedSearch ||
        [c.nom_classe, c.nom_matiere, c.nom_enseignant, c.jour_libelle, c.salle]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch))
    )
  }, [creneaux, search, teacherFilter, classFilter, yearFilter, dayFilter])

  const stats = useMemo(() => {
    const teacherIds = new Set(filteredCreneaux.map((creneau) => creneau.enseignant))
    const classIds = new Set(filteredCreneaux.map((creneau) => creneau.classe))
    const totalMinutes = filteredCreneaux.reduce((total, creneau) => {
      const [startHour, startMinute] = creneau.heure_debut.split(":").map(Number)
      const [endHour, endMinute] = creneau.heure_fin.split(":").map(Number)
      return total + (endHour * 60 + endMinute - (startHour * 60 + startMinute))
    }, 0)

    return {
      creneaux: filteredCreneaux.length,
      enseignants: teacherIds.size,
      classes: classIds.size,
      heures: Math.round((totalMinutes / 60) * 10) / 10,
    }
  }, [filteredCreneaux])

  const weeklyCreneaux = useMemo(() => {
    const grouped = new Map<number, Creneau[]>()
    for (const jour of jours) {
      grouped.set(Number(jour.value), [])
    }

    for (const creneau of filteredCreneaux) {
      const dayCreneaux = grouped.get(creneau.jour)
      if (dayCreneaux) {
        dayCreneaux.push(creneau)
      } else {
        grouped.set(creneau.jour, [creneau])
      }
    }

    for (const [, dayCreneaux] of grouped) {
      dayCreneaux.sort((a, b) => a.heure_debut.localeCompare(b.heure_debut))
    }

    return grouped
  }, [filteredCreneaux])

  async function loadData() {
    setIsLoading(true)
    setError("")
    try {
      const [
        creneauxResponse,
        classesResponse,
        enseignantsResponse,
        matieresResponse,
        anneesResponse,
        enseignantsComptesResponse,
      ] = await Promise.all([
        apiRequest<ApiList<Creneau>>("/emploi_du_temps/creneaux/"),
        apiRequest<ApiList<Classe>>("/eleves/classes/"),
        apiRequest<ApiList<Enseignant>>("/enseignants/liste/"),
        apiRequest<ApiList<Matiere>>("/enseignants/matieres/"),
        apiRequest<ApiList<AnneeScolaire>>("/eleves/annees/"),
        apiRequest<ApiList<EnseignantCompte>>("/auth/enseignants/"),
      ])

      setCreneaux(getList(creneauxResponse))
      setClasses(getList(classesResponse))
      setEnseignants(getList(enseignantsResponse))
      setMatieres(getList(matieresResponse))
      setAnnees(getList(anneesResponse))
      setTeacherAccountsCount(getList(enseignantsComptesResponse).length)
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Chargement des emplois du temps impossible."
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  function updateField<K extends keyof CreneauForm>(
    field: K,
    value: CreneauForm[K]
  ) {
    setForm((previous) => ({ ...previous, [field]: value }))
  }

  function resetForm() {
    setSelectedCreneau(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(false)
  }

  function resetFilters() {
    setSearch("")
    setTeacherFilter("all")
    setClassFilter("all")
    setYearFilter("all")
    setDayFilter("all")
  }

  function startCreate() {
    setSelectedCreneau(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(true)
  }

  function startEdit(creneau: Creneau) {
    setSelectedCreneau(creneau)
    setForm({
      classe: String(creneau.classe),
      enseignant: String(creneau.enseignant),
      matiere: String(creneau.matiere),
      annee_scolaire: String(creneau.annee_scolaire),
      jour: String(creneau.jour),
      heure_debut: creneau.heure_debut,
      heure_fin: creneau.heure_fin,
      salle: creneau.salle ?? "",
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
      if (!enseignants.length) {
        throw new Error(
          "Aucun enseignant disponible. Creez d'abord un enseignant dans l'administration."
        )
      }

      const payload = {
        classe: Number(form.classe),
        enseignant: Number(form.enseignant),
        matiere: Number(form.matiere),
        annee_scolaire: Number(form.annee_scolaire),
        jour: Number(form.jour),
        heure_debut: form.heure_debut,
        heure_fin: form.heure_fin,
        salle: form.salle.trim(),
      }

      if (selectedCreneau) {
        await apiRequest<Creneau>(`/emploi_du_temps/creneaux/${selectedCreneau.id}/`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        })
        setSuccess("Creneau modifie avec succes.")
      } else {
        await apiRequest<Creneau>("/emploi_du_temps/creneaux/", {
          method: "POST",
          body: JSON.stringify(payload),
        })
        setSuccess("Creneau ajoute avec succes.")
      }

      setSelectedCreneau(null)
      setForm(emptyForm)
      setIsFormOpen(false)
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

  async function handleDelete(creneau: Creneau) {
    const confirmed = window.confirm(
      `Supprimer le creneau ${creneau.jour_libelle} ${creneau.heure_debut}-${creneau.heure_fin} (${creneau.nom_classe}) ?`
    )
    if (!confirmed) return

    setError("")
    setSuccess("")
    try {
      await apiRequest<null>(`/emploi_du_temps/creneaux/${creneau.id}/`, {
        method: "DELETE",
      })
      setSuccess("Creneau supprime avec succes.")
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
        <SiteHeader title="Gestion des emplois du temps" />
        <main className="@container/main flex flex-1 flex-col gap-6 py-6">
          <section className="px-4 lg:px-6">
            <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Emplois du temps</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                  Planifiez les creneaux des enseignants par classe, matiere et
                  annee scolaire.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="outline" onClick={() => void loadData()}>
                  <RefreshCwIcon className="size-4" />
                  Actualiser
                </Button>
                <Button onClick={startCreate}>
                  <PlusIcon className="size-4" />
                  Ajouter un creneau
                </Button>
              </div>
            </div>
          </section>

          <section className="grid gap-3 px-4 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
            <div className="rounded-lg border bg-card p-4">
              <p className="text-sm text-muted-foreground">Creneaux</p>
              <p className="mt-2 text-2xl font-semibold">{stats.creneaux}</p>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <p className="text-sm text-muted-foreground">Enseignants planifies</p>
              <p className="mt-2 text-2xl font-semibold">{stats.enseignants}</p>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <p className="text-sm text-muted-foreground">Classes concernees</p>
              <p className="mt-2 text-2xl font-semibold">{stats.classes}</p>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <p className="text-sm text-muted-foreground">Volume horaire</p>
              <p className="mt-2 text-2xl font-semibold">{stats.heures} h</p>
            </div>
          </section>

          <section className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>Liste des creneaux</CardTitle>
                    <CardDescription>
                      {filteredCreneaux.length} creneau
                      {filteredCreneaux.length > 1 ? "x" : ""} affiche
                      {filteredCreneaux.length > 1 ? "s" : ""}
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
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
                  <Select value={teacherFilter} onValueChange={setTeacherFilter}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Enseignant" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les enseignants</SelectItem>
                      {enseignants.map((enseignant) => (
                        <SelectItem key={enseignant.id} value={String(enseignant.id)}>
                          {`${enseignant.utilisateur.first_name} ${enseignant.utilisateur.last_name}`.trim() ||
                            enseignant.matricule}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={classFilter} onValueChange={setClassFilter}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Classe" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les classes</SelectItem>
                      {classes.map((classe) => (
                        <SelectItem key={classe.id} value={String(classe.id)}>
                          {classe.nom} - {classe.niveau}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={yearFilter} onValueChange={setYearFilter}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Annee" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les annees</SelectItem>
                      {annees.map((annee) => (
                        <SelectItem key={annee.id} value={String(annee.id)}>
                          {annee.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={dayFilter} onValueChange={setDayFilter}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Jour" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les jours</SelectItem>
                      {jours.map((jour) => (
                        <SelectItem key={jour.value} value={jour.value}>
                          {jour.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="outline" onClick={resetFilters}>
                    Reinitialiser
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant={viewMode === "table" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode("table")}
                  >
                    Vue tableau
                  </Button>
                  <Button
                    variant={viewMode === "week" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode("week")}
                  >
                    Vue hebdomadaire
                  </Button>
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

                {viewMode === "table" ? (
                  <div className="overflow-hidden rounded-lg border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Jour</TableHead>
                          <TableHead>Horaire</TableHead>
                          <TableHead>Classe</TableHead>
                          <TableHead>Matiere</TableHead>
                          <TableHead>Enseignant</TableHead>
                          <TableHead>Salle</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {isLoading ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-28 text-center">
                              <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                <Loader2Icon className="size-4 animate-spin" />
                                Chargement des creneaux...
                              </span>
                            </TableCell>
                          </TableRow>
                        ) : filteredCreneaux.length ? (
                          filteredCreneaux.map((creneau) => (
                            <TableRow key={creneau.id}>
                              <TableCell>{creneau.jour_libelle}</TableCell>
                              <TableCell>
                                {creneau.heure_debut} - {creneau.heure_fin}
                              </TableCell>
                              <TableCell>{creneau.nom_classe}</TableCell>
                              <TableCell>{creneau.nom_matiere}</TableCell>
                              <TableCell>{creneau.nom_enseignant}</TableCell>
                              <TableCell>{creneau.salle || "-"}</TableCell>
                              <TableCell>
                                <div className="flex justify-end gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => startEdit(creneau)}
                                  >
                                    <EditIcon className="size-4" />
                                    Modifier
                                  </Button>
                                  <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => void handleDelete(creneau)}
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
                            <TableCell colSpan={7} className="h-28 text-center">
                              Aucun creneau trouve.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                ) : isLoading ? (
                  <div className="flex h-28 items-center justify-center rounded-lg border text-sm text-muted-foreground">
                    <Loader2Icon className="mr-2 size-4 animate-spin" />
                    Chargement des creneaux...
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {jours.map((jour) => {
                      const dayCreneaux = weeklyCreneaux.get(Number(jour.value)) ?? []

                      return (
                        <Card key={jour.value}>
                          <CardHeader>
                            <CardTitle className="text-base">{jour.label}</CardTitle>
                            <CardDescription>
                              {dayCreneaux.length} creneau
                              {dayCreneaux.length > 1 ? "x" : ""}
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="grid gap-2">
                            {dayCreneaux.length ? (
                              dayCreneaux.map((creneau) => (
                                <div
                                  key={creneau.id}
                                  className="rounded-md border p-2 text-sm"
                                >
                                  <p className="font-medium">
                                    {creneau.heure_debut} - {creneau.heure_fin}
                                  </p>
                                  <p>{creneau.nom_matiere}</p>
                                  <p className="text-muted-foreground">
                                    {creneau.nom_classe} - {creneau.nom_enseignant}
                                  </p>
                                  <div className="mt-2 flex gap-2">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => startEdit(creneau)}
                                    >
                                      <EditIcon className="size-4" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => void handleDelete(creneau)}
                                    >
                                      <Trash2Icon className="size-4" />
                                    </Button>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <p className="text-sm text-muted-foreground">
                                Aucun creneau.
                              </p>
                            )}
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </section>

          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {selectedCreneau ? "Modifier le creneau" : "Ajouter un creneau"}
                </DialogTitle>
                <DialogDescription>
                  Renseignez le jour, l'horaire et les affectations.
                </DialogDescription>
              </DialogHeader>
              <form className="grid gap-4" onSubmit={handleSubmit}>
                {!enseignants.length ? (
                  <p className="rounded-md border border-amber-400/40 bg-amber-100/40 px-3 py-2 text-sm text-amber-700">
                    {teacherAccountsCount > 0
                      ? "Des comptes enseignants existent, mais aucun profil enseignant n'est disponible pour les creneaux. Il faut creer/relier les profils dans le module Enseignants."
                      : "Aucun enseignant n'est disponible pour l'instant. Ajoutez un enseignant avant de creer un creneau."}
                  </p>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label>Classe</Label>
                    <Select
                      value={form.classe}
                      onValueChange={(value) => updateField("classe", value)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choisir une classe" />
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
                    <Label>Matiere</Label>
                    <Select
                      value={form.matiere}
                      onValueChange={(value) => updateField("matiere", value)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choisir une matiere" />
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
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label>Enseignant</Label>
                    <Select
                      value={form.enseignant}
                      onValueChange={(value) => updateField("enseignant", value)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue
                          placeholder={
                            enseignants.length
                              ? "Choisir un enseignant"
                              : "Aucun enseignant disponible"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {enseignants.length ? (
                          enseignants.map((enseignant) => (
                            <SelectItem
                              key={enseignant.id}
                              value={String(enseignant.id)}
                            >
                              {`${enseignant.utilisateur.first_name} ${enseignant.utilisateur.last_name}`.trim() ||
                                enseignant.matricule}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="none" disabled>
                            Aucun enseignant
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Annee scolaire</Label>
                    <Select
                      value={form.annee_scolaire}
                      onValueChange={(value) =>
                        updateField("annee_scolaire", value)
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choisir une annee" />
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
                  <div className="grid gap-2 sm:col-span-2">
                    <Label>Jour</Label>
                    <Select
                      value={form.jour}
                      onValueChange={(value) => updateField("jour", value)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choisir un jour" />
                      </SelectTrigger>
                      <SelectContent>
                        {jours.map((jour) => (
                          <SelectItem key={jour.value} value={jour.value}>
                            {jour.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="heure-debut">Debut</Label>
                    <Input
                      id="heure-debut"
                      type="time"
                      value={form.heure_debut}
                      onChange={(event) =>
                        updateField("heure_debut", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="heure-fin">Fin</Label>
                    <Input
                      id="heure-fin"
                      type="time"
                      value={form.heure_fin}
                      onChange={(event) => updateField("heure_fin", event.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="salle">Salle</Label>
                  <Input
                    id="salle"
                    value={form.salle}
                    onChange={(event) => updateField("salle", event.target.value)}
                    placeholder="Ex: B12"
                  />
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={resetForm}>
                    <XIcon className="size-4" />
                    Annuler
                  </Button>
                  <Button type="submit" disabled={isSaving || !enseignants.length}>
                    {isSaving ? (
                      <Loader2Icon className="size-4 animate-spin" />
                    ) : selectedCreneau ? (
                      <EditIcon className="size-4" />
                    ) : (
                      <PlusIcon className="size-4" />
                    )}
                    {selectedCreneau ? "Enregistrer" : "Ajouter"}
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
