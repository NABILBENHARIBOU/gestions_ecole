import type { FormEvent } from "react"
import { useEffect, useMemo, useState } from "react"
import {
  EditIcon,
  Loader2Icon,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
  Trash2Icon,
  UserPlusIcon,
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

type Classe = {
  id: number
  nom: string
  niveau: string
  capacite: number
}

type ApiEleve = {
  id: number
  utilisateur: {
    id: number
    username: string
    email: string
    first_name: string
    last_name: string
    telephone: string
  }
  matricule: string
  classe: Classe | null
  date_naissance: string | null
  genre: "M" | "F" | ""
  adresse: string
  nom_parent: string
  tel_parent: string
  email_parent: string
  inscrit_le: string
}

type EleveForm = {
  username: string
  email: string
  first_name: string
  last_name: string
  telephone: string
  password: string
  matricule: string
  classe_id: string
  date_naissance: string
  genre: "M" | "F" | ""
  adresse: string
  nom_parent: string
  tel_parent: string
  email_parent: string
}

const emptyForm: EleveForm = {
  username: "",
  email: "",
  first_name: "",
  last_name: "",
  telephone: "",
  password: "",
  matricule: "",
  classe_id: "none",
  date_naissance: "",
  genre: "",
  adresse: "",
  nom_parent: "",
  tel_parent: "",
  email_parent: "",
}

function getList<T>(response: ApiList<T>) {
  return Array.isArray(response) ? response : response.results
}

function formatDate(date: string | null) {
  if (!date) {
    return "-"
  }

  return new Intl.DateTimeFormat("fr-FR").format(new Date(date))
}

function getFullName(eleve: ApiEleve) {
  return `${eleve.utilisateur.first_name} ${eleve.utilisateur.last_name}`.trim()
}

export default function AdminEleves() {
  const [eleves, setEleves] = useState<ApiEleve[]>([])
  const [classes, setClasses] = useState<Classe[]>([])
  const [search, setSearch] = useState("")
  const [selectedEleve, setSelectedEleve] = useState<ApiEleve | null>(null)
  const [form, setForm] = useState<EleveForm>(emptyForm)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)

  const filteredEleves = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    if (!normalizedSearch) {
      return eleves
    }

    return eleves.filter((eleve) => {
      const fields = [
        getFullName(eleve),
        eleve.utilisateur.username,
        eleve.matricule,
        eleve.classe?.nom ?? "",
        eleve.nom_parent,
        eleve.tel_parent,
      ]

      return fields.some((field) =>
        field.toLowerCase().includes(normalizedSearch)
      )
    })
  }, [eleves, search])

  async function loadData() {
    setIsLoading(true)
    setError("")

    try {
      const [elevesResponse, classesResponse] = await Promise.all([
        apiRequest<ApiList<ApiEleve>>("/eleves/liste/"),
        apiRequest<ApiList<Classe>>("/eleves/classes/"),
      ])

      setEleves(getList(elevesResponse))
      setClasses(getList(classesResponse))
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Chargement des eleves impossible."
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  function updateField<K extends keyof EleveForm>(field: K, value: EleveForm[K]) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function resetForm() {
    setSelectedEleve(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(false)
  }

  function clearFormAfterSave() {
    setSelectedEleve(null)
    setForm(emptyForm)
    setIsFormOpen(false)
  }

  function startCreate() {
    setSelectedEleve(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(true)
  }

  function startEdit(eleve: ApiEleve) {
    setSelectedEleve(eleve)
    setError("")
    setSuccess("")
    setForm({
      username: eleve.utilisateur.username,
      email: eleve.utilisateur.email ?? "",
      first_name: eleve.utilisateur.first_name ?? "",
      last_name: eleve.utilisateur.last_name ?? "",
      telephone: eleve.utilisateur.telephone ?? "",
      password: "",
      matricule: eleve.matricule,
      classe_id: eleve.classe ? String(eleve.classe.id) : "none",
      date_naissance: eleve.date_naissance ?? "",
      genre: eleve.genre,
      adresse: eleve.adresse ?? "",
      nom_parent: eleve.nom_parent ?? "",
      tel_parent: eleve.tel_parent ?? "",
      email_parent: eleve.email_parent ?? "",
    })
    setIsFormOpen(true)
  }

  function buildPayload() {
    return {
      username: form.username,
      email: form.email,
      first_name: form.first_name,
      last_name: form.last_name,
      telephone: form.telephone,
      ...(form.password ? { password: form.password } : {}),
      matricule: form.matricule,
      classe_id: form.classe_id === "none" ? null : Number(form.classe_id),
      date_naissance: form.date_naissance || null,
      genre: form.genre,
      adresse: form.adresse,
      nom_parent: form.nom_parent,
      tel_parent: form.tel_parent,
      email_parent: form.email_parent,
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setSuccess("")
    setIsSaving(true)

    try {
      if (selectedEleve) {
        await apiRequest<ApiEleve>(`/eleves/liste/${selectedEleve.id}/`, {
          method: "PATCH",
          body: JSON.stringify(buildPayload()),
        })
        setSuccess("Eleve modifie avec succes.")
      } else {
        await apiRequest<ApiEleve>("/eleves/liste/", {
          method: "POST",
          body: JSON.stringify({
            ...buildPayload(),
            password: form.password,
          }),
        })
        setSuccess("Eleve ajoute avec succes.")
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

  async function handleDelete(eleve: ApiEleve) {
    const confirmed = window.confirm(
      `Supprimer l'eleve ${getFullName(eleve) || eleve.matricule} ?`
    )

    if (!confirmed) {
      return
    }

    setError("")
    setSuccess("")

    try {
      await apiRequest<null>(`/eleves/liste/${eleve.id}/`, {
        method: "DELETE",
      })
      setSuccess("Eleve supprime avec succes.")

      if (selectedEleve?.id === eleve.id) {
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
        <SiteHeader title="Gestion des eleves" />
        <main className="@container/main flex flex-1 flex-col gap-6 py-6">
          <section className="px-4 lg:px-6">
            <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Liste des eleves</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                  Ajoutez, modifiez, recherchez et supprimez les eleves inscrits
                  au Groupe Scolaire Djitihad.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="outline" onClick={() => void loadData()}>
                  <RefreshCwIcon className="size-4" />
                  Actualiser
                </Button>
                <Button onClick={startCreate}>
                  <UserPlusIcon className="size-4" />
                  Ajouter un eleve
                </Button>
              </div>
            </div>
          </section>

          <section className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>Eleves inscrits</CardTitle>
                    <CardDescription>
                      {filteredEleves.length} eleve
                      {filteredEleves.length > 1 ? "s" : ""} affiche
                      {filteredEleves.length > 1 ? "s" : ""}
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
                        <TableHead>Eleve</TableHead>
                        <TableHead>Matricule</TableHead>
                        <TableHead>Classe</TableHead>
                        <TableHead>Genre</TableHead>
                        <TableHead>Parent</TableHead>
                        <TableHead>Inscrit le</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={7} className="h-28 text-center">
                            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                              <Loader2Icon className="size-4 animate-spin" />
                              Chargement des eleves...
                            </span>
                          </TableCell>
                        </TableRow>
                      ) : filteredEleves.length ? (
                        filteredEleves.map((eleve) => (
                          <TableRow key={eleve.id}>
                            <TableCell>
                              <div className="font-medium">
                                {getFullName(eleve) || eleve.utilisateur.username}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {eleve.utilisateur.email || eleve.utilisateur.username}
                              </div>
                            </TableCell>
                            <TableCell>{eleve.matricule}</TableCell>
                            <TableCell>{eleve.classe?.nom ?? "-"}</TableCell>
                            <TableCell>
                              {eleve.genre ? (
                                <Badge variant="outline">
                                  {eleve.genre === "M" ? "Garcon" : "Fille"}
                                </Badge>
                              ) : (
                                "-"
                              )}
                            </TableCell>
                            <TableCell>
                              <div>{eleve.nom_parent || "-"}</div>
                              <div className="text-xs text-muted-foreground">
                                {eleve.tel_parent || eleve.email_parent || ""}
                              </div>
                            </TableCell>
                            <TableCell>{formatDate(eleve.inscrit_le)}</TableCell>
                            <TableCell>
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => startEdit(eleve)}
                                >
                                  <EditIcon className="size-4" />
                                  Modifier
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => void handleDelete(eleve)}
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
                            Aucun eleve trouve.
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
                <DialogTitle className="flex items-center gap-2">
                  {selectedEleve ? (
                    <EditIcon className="size-4 text-primary" />
                  ) : (
                    <PlusIcon className="size-4 text-primary" />
                  )}
                  {selectedEleve ? "Modifier l'eleve" : "Ajouter un eleve"}
                </DialogTitle>
                <DialogDescription>
                  {selectedEleve
                    ? "Mettez a jour les informations de l'eleve selectionne."
                    : "Creez le compte utilisateur et le profil eleve."}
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
                    <Label htmlFor="first-name">Prenom</Label>
                    <Input
                      id="first-name"
                      value={form.first_name}
                      onChange={(event) =>
                        updateField("first_name", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="last-name">Nom</Label>
                    <Input
                      id="last-name"
                      value={form.last_name}
                      onChange={(event) =>
                        updateField("last_name", event.target.value)
                      }
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="username">Nom d'utilisateur</Label>
                    <Input
                      id="username"
                      value={form.username}
                      onChange={(event) =>
                        updateField("username", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="password">
                      Mot de passe {selectedEleve ? "(optionnel)" : ""}
                    </Label>
                    <Input
                      id="password"
                      type="password"
                      value={form.password}
                      onChange={(event) =>
                        updateField("password", event.target.value)
                      }
                      minLength={8}
                      required={!selectedEleve}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="grid gap-2">
                    <Label htmlFor="matricule">Matricule</Label>
                    <Input
                      id="matricule"
                      value={form.matricule}
                      onChange={(event) =>
                        updateField("matricule", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="classe">Classe</Label>
                    <Select
                      value={form.classe_id}
                      onValueChange={(value) =>
                        updateField("classe_id", value)
                      }
                    >
                      <SelectTrigger id="classe" className="w-full">
                        <SelectValue placeholder="Choisir une classe" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Aucune classe</SelectItem>
                        {classes.map((classe) => (
                          <SelectItem key={classe.id} value={String(classe.id)}>
                            {classe.nom} - {classe.niveau}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="genre">Genre</Label>
                    <Select
                      value={form.genre || "none"}
                      onValueChange={(value) =>
                        updateField(
                          "genre",
                          value === "none" ? "" : (value as "M" | "F")
                        )
                      }
                    >
                      <SelectTrigger id="genre" className="w-full">
                        <SelectValue placeholder="Choisir un genre" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Non precise</SelectItem>
                        <SelectItem value="M">Garcon</SelectItem>
                        <SelectItem value="F">Fille</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="grid gap-2">
                    <Label htmlFor="birth-date">Date de naissance</Label>
                    <Input
                      id="birth-date"
                      type="date"
                      value={form.date_naissance}
                      onChange={(event) =>
                        updateField("date_naissance", event.target.value)
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email eleve</Label>
                    <Input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="telephone">Telephone eleve</Label>
                    <Input
                      id="telephone"
                      value={form.telephone}
                      onChange={(event) =>
                        updateField("telephone", event.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="adresse">Adresse</Label>
                  <Input
                    id="adresse"
                    value={form.adresse}
                    onChange={(event) =>
                      updateField("adresse", event.target.value)
                    }
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="grid gap-2">
                    <Label htmlFor="parent-name">Nom du parent</Label>
                    <Input
                      id="parent-name"
                      value={form.nom_parent}
                      onChange={(event) =>
                        updateField("nom_parent", event.target.value)
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="parent-phone">Telephone parent</Label>
                    <Input
                      id="parent-phone"
                      value={form.tel_parent}
                      onChange={(event) =>
                        updateField("tel_parent", event.target.value)
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="parent-email">Email parent</Label>
                    <Input
                      id="parent-email"
                      type="email"
                      value={form.email_parent}
                      onChange={(event) =>
                        updateField("email_parent", event.target.value)
                      }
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
                    ) : selectedEleve ? (
                      <EditIcon className="size-4" />
                    ) : (
                      <UserPlusIcon className="size-4" />
                    )}
                    {selectedEleve ? "Enregistrer" : "Ajouter"}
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
