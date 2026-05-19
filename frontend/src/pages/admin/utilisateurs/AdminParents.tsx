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
  UsersRoundIcon,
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

type ParentUser = {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  telephone: string
  cree_le: string
}

type ParentForm = {
  username: string
  email: string
  first_name: string
  last_name: string
  telephone: string
  password: string
}

const emptyForm: ParentForm = {
  username: "",
  email: "",
  first_name: "",
  last_name: "",
  telephone: "",
  password: "",
}

function getList<T>(response: ApiList<T>) {
  return Array.isArray(response) ? response : response.results
}

function getFullName(parent: ParentUser) {
  return `${parent.first_name} ${parent.last_name}`.trim()
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("fr-FR").format(new Date(date))
}

export default function AdminParents() {
  const [parents, setParents] = useState<ParentUser[]>([])
  const [search, setSearch] = useState("")
  const [selectedParent, setSelectedParent] = useState<ParentUser | null>(null)
  const [form, setForm] = useState<ParentForm>(emptyForm)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)

  const filteredParents = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    if (!normalizedSearch) {
      return parents
    }

    return parents.filter((parent) =>
      [
        getFullName(parent),
        parent.username,
        parent.email,
        parent.telephone,
      ].some((field) => field.toLowerCase().includes(normalizedSearch))
    )
  }, [parents, search])

  async function loadParents() {
    setIsLoading(true)
    setError("")

    try {
      const response = await apiRequest<ApiList<ParentUser>>("/auth/parents/")
      setParents(getList(response))
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Chargement des parents impossible."
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadParents()
  }, [])

  function updateField<K extends keyof ParentForm>(
    field: K,
    value: ParentForm[K]
  ) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function resetForm() {
    setSelectedParent(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(false)
  }

  function clearFormAfterSave() {
    setSelectedParent(null)
    setForm(emptyForm)
    setIsFormOpen(false)
  }

  function startCreate() {
    setSelectedParent(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(true)
  }

  function startEdit(parent: ParentUser) {
    setSelectedParent(parent)
    setError("")
    setSuccess("")
    setForm({
      username: parent.username,
      email: parent.email ?? "",
      first_name: parent.first_name ?? "",
      last_name: parent.last_name ?? "",
      telephone: parent.telephone ?? "",
      password: "",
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
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setSuccess("")
    setIsSaving(true)

    try {
      if (selectedParent) {
        await apiRequest<ParentUser>(`/auth/parents/${selectedParent.id}/`, {
          method: "PATCH",
          body: JSON.stringify(buildPayload()),
        })
        setSuccess("Parent modifie avec succes.")
      } else {
        await apiRequest<ParentUser>("/auth/parents/", {
          method: "POST",
          body: JSON.stringify({
            ...buildPayload(),
            password: form.password,
          }),
        })
        setSuccess("Parent ajoute avec succes.")
      }

      clearFormAfterSave()
      await loadParents()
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

  async function handleDelete(parent: ParentUser) {
    const confirmed = window.confirm(
      `Supprimer le parent ${getFullName(parent) || parent.username} ?`
    )

    if (!confirmed) {
      return
    }

    setError("")
    setSuccess("")

    try {
      await apiRequest<null>(`/auth/parents/${parent.id}/`, {
        method: "DELETE",
      })
      setSuccess("Parent supprime avec succes.")

      if (selectedParent?.id === parent.id) {
        resetForm()
      }

      await loadParents()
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
        <SiteHeader title="Gestion des parents" />
        <main className="@container/main flex flex-1 flex-col gap-6 py-6">
          <section className="px-4 lg:px-6">
            <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Liste des parents</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                  Ajoutez, modifiez, recherchez et supprimez les comptes parents
                  du Groupe Scolaire Djitihad.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="outline" onClick={() => void loadParents()}>
                  <RefreshCwIcon className="size-4" />
                  Actualiser
                </Button>
                <Button onClick={startCreate}>
                  <UserPlusIcon className="size-4" />
                  Ajouter un parent
                </Button>
              </div>
            </div>
          </section>

          <section className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>Parents inscrits</CardTitle>
                    <CardDescription>
                      {filteredParents.length} parent
                      {filteredParents.length > 1 ? "s" : ""} affiche
                      {filteredParents.length > 1 ? "s" : ""}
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
                        <TableHead>Parent</TableHead>
                        <TableHead>Identifiant</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Telephone</TableHead>
                        <TableHead>Inscrit le</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={6} className="h-28 text-center">
                            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                              <Loader2Icon className="size-4 animate-spin" />
                              Chargement des parents...
                            </span>
                          </TableCell>
                        </TableRow>
                      ) : filteredParents.length ? (
                        filteredParents.map((parent) => (
                          <TableRow key={parent.id}>
                            <TableCell>
                              <div className="flex items-center gap-2 font-medium">
                                <UsersRoundIcon className="size-4 text-primary" />
                                {getFullName(parent) || parent.username}
                              </div>
                            </TableCell>
                            <TableCell>{parent.username}</TableCell>
                            <TableCell>{parent.email || "-"}</TableCell>
                            <TableCell>{parent.telephone || "-"}</TableCell>
                            <TableCell>{formatDate(parent.cree_le)}</TableCell>
                            <TableCell>
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => startEdit(parent)}
                                >
                                  <EditIcon className="size-4" />
                                  Modifier
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => void handleDelete(parent)}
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
                            Aucun parent trouve.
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
                  {selectedParent ? (
                    <EditIcon className="size-4 text-primary" />
                  ) : (
                    <PlusIcon className="size-4 text-primary" />
                  )}
                  {selectedParent ? "Modifier le parent" : "Ajouter un parent"}
                </DialogTitle>
                <DialogDescription>
                  {selectedParent
                    ? "Mettez a jour les informations du parent selectionne."
                    : "Creez un compte parent pour acceder a l'espace famille."}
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
                    <Label htmlFor="parent-first-name">Prenom</Label>
                    <Input
                      id="parent-first-name"
                      value={form.first_name}
                      onChange={(event) =>
                        updateField("first_name", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="parent-last-name">Nom</Label>
                    <Input
                      id="parent-last-name"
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
                    <Label htmlFor="parent-username">Nom d'utilisateur</Label>
                    <Input
                      id="parent-username"
                      value={form.username}
                      onChange={(event) =>
                        updateField("username", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="parent-password">
                      Mot de passe {selectedParent ? "(optionnel)" : ""}
                    </Label>
                    <Input
                      id="parent-password"
                      type="password"
                      value={form.password}
                      onChange={(event) =>
                        updateField("password", event.target.value)
                      }
                      minLength={8}
                      required={!selectedParent}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="parent-email">Email</Label>
                    <Input
                      id="parent-email"
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="parent-phone">Telephone</Label>
                    <Input
                      id="parent-phone"
                      value={form.telephone}
                      onChange={(event) =>
                        updateField("telephone", event.target.value)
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
                    ) : selectedParent ? (
                      <EditIcon className="size-4" />
                    ) : (
                      <UserPlusIcon className="size-4" />
                    )}
                    {selectedParent ? "Enregistrer" : "Ajouter"}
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
