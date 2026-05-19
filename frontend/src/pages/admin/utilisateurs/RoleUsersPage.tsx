import type { FormEvent } from "react"
import { useEffect, useMemo, useState } from "react"
import type { LucideIcon } from "lucide-react"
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

type RoleUser = {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  telephone: string
  cree_le: string
}

type RoleUserForm = {
  username: string
  email: string
  first_name: string
  last_name: string
  telephone: string
  password: string
}

type RoleUsersPageProps = {
  endpoint: string
  singular: string
  plural: string
  headerTitle: string
  listTitle: string
  description: string
  tableTitle: string
  Icon: LucideIcon
}

const emptyForm: RoleUserForm = {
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

function getFullName(user: RoleUser) {
  return `${user.first_name} ${user.last_name}`.trim()
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("fr-FR").format(new Date(date))
}

export function RoleUsersPage({
  endpoint,
  singular,
  plural,
  headerTitle,
  listTitle,
  description,
  tableTitle,
  Icon,
}: RoleUsersPageProps) {
  const [users, setUsers] = useState<RoleUser[]>([])
  const [search, setSearch] = useState("")
  const [selectedUser, setSelectedUser] = useState<RoleUser | null>(null)
  const [form, setForm] = useState<RoleUserForm>(emptyForm)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)

  const filteredUsers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    if (!normalizedSearch) {
      return users
    }

    return users.filter((user) =>
      [getFullName(user), user.username, user.email, user.telephone].some(
        (field) => field.toLowerCase().includes(normalizedSearch)
      )
    )
  }, [users, search])

  async function loadUsers() {
    setIsLoading(true)
    setError("")

    try {
      const response = await apiRequest<ApiList<RoleUser>>(endpoint)
      setUsers(getList(response))
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : `Chargement des ${plural} impossible.`
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadUsers()
  }, [])

  function updateField<K extends keyof RoleUserForm>(
    field: K,
    value: RoleUserForm[K]
  ) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function resetForm() {
    setSelectedUser(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(false)
  }

  function clearFormAfterSave() {
    setSelectedUser(null)
    setForm(emptyForm)
    setIsFormOpen(false)
  }

  function startCreate() {
    setSelectedUser(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(true)
  }

  function startEdit(user: RoleUser) {
    setSelectedUser(user)
    setError("")
    setSuccess("")
    setForm({
      username: user.username,
      email: user.email ?? "",
      first_name: user.first_name ?? "",
      last_name: user.last_name ?? "",
      telephone: user.telephone ?? "",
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
      if (selectedUser) {
        await apiRequest<RoleUser>(`${endpoint}${selectedUser.id}/`, {
          method: "PATCH",
          body: JSON.stringify(buildPayload()),
        })
        setSuccess(`${singular} modifie avec succes.`)
      } else {
        await apiRequest<RoleUser>(endpoint, {
          method: "POST",
          body: JSON.stringify({
            ...buildPayload(),
            password: form.password,
          }),
        })
        setSuccess(`${singular} ajoute avec succes.`)
      }

      clearFormAfterSave()
      await loadUsers()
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

  async function handleDelete(user: RoleUser) {
    const confirmed = window.confirm(
      `Supprimer ${singular.toLowerCase()} ${getFullName(user) || user.username} ?`
    )

    if (!confirmed) {
      return
    }

    setError("")
    setSuccess("")

    try {
      await apiRequest<null>(`${endpoint}${user.id}/`, {
        method: "DELETE",
      })
      setSuccess(`${singular} supprime avec succes.`)

      if (selectedUser?.id === user.id) {
        resetForm()
      }

      await loadUsers()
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
        <SiteHeader title={headerTitle} />
        <main className="@container/main flex flex-1 flex-col gap-6 py-6">
          <section className="px-4 lg:px-6">
            <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold">{listTitle}</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                  {description}
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="outline" onClick={() => void loadUsers()}>
                  <RefreshCwIcon className="size-4" />
                  Actualiser
                </Button>
                <Button onClick={startCreate}>
                  <UserPlusIcon className="size-4" />
                  Ajouter {singular.toLowerCase()}
                </Button>
              </div>
            </div>
          </section>

          <section className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>{tableTitle}</CardTitle>
                    <CardDescription>
                      {filteredUsers.length} {singular.toLowerCase()}
                      {filteredUsers.length > 1 ? "s" : ""} affiche
                      {filteredUsers.length > 1 ? "s" : ""}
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
                        <TableHead>{singular}</TableHead>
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
                              Chargement des {plural}...
                            </span>
                          </TableCell>
                        </TableRow>
                      ) : filteredUsers.length ? (
                        filteredUsers.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell>
                              <div className="flex items-center gap-2 font-medium">
                                <Icon className="size-4 text-primary" />
                                {getFullName(user) || user.username}
                              </div>
                            </TableCell>
                            <TableCell>{user.username}</TableCell>
                            <TableCell>{user.email || "-"}</TableCell>
                            <TableCell>{user.telephone || "-"}</TableCell>
                            <TableCell>{formatDate(user.cree_le)}</TableCell>
                            <TableCell>
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => startEdit(user)}
                                >
                                  <EditIcon className="size-4" />
                                  Modifier
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => void handleDelete(user)}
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
                            Aucun {singular.toLowerCase()} trouve.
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
                  {selectedUser ? (
                    <EditIcon className="size-4 text-primary" />
                  ) : (
                    <PlusIcon className="size-4 text-primary" />
                  )}
                  {selectedUser
                    ? `Modifier ${singular.toLowerCase()}`
                    : `Ajouter ${singular.toLowerCase()}`}
                </DialogTitle>
                <DialogDescription>
                  {selectedUser
                    ? `Mettez a jour les informations de ${singular.toLowerCase()} selectionne.`
                    : `Creez un compte ${singular.toLowerCase()} pour acceder a son espace.`}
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
                    <Label htmlFor="role-user-first-name">Prenom</Label>
                    <Input
                      id="role-user-first-name"
                      value={form.first_name}
                      onChange={(event) =>
                        updateField("first_name", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="role-user-last-name">Nom</Label>
                    <Input
                      id="role-user-last-name"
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
                    <Label htmlFor="role-user-username">Nom d'utilisateur</Label>
                    <Input
                      id="role-user-username"
                      value={form.username}
                      onChange={(event) =>
                        updateField("username", event.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="role-user-password">
                      Mot de passe {selectedUser ? "(optionnel)" : ""}
                    </Label>
                    <Input
                      id="role-user-password"
                      type="password"
                      value={form.password}
                      onChange={(event) =>
                        updateField("password", event.target.value)
                      }
                      minLength={8}
                      required={!selectedUser}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="role-user-email">Email</Label>
                    <Input
                      id="role-user-email"
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="role-user-phone">Telephone</Label>
                    <Input
                      id="role-user-phone"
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
                    ) : selectedUser ? (
                      <EditIcon className="size-4" />
                    ) : (
                      <UserPlusIcon className="size-4" />
                    )}
                    {selectedUser ? "Enregistrer" : "Ajouter"}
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
