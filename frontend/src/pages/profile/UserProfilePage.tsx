import { useEffect, useMemo, useState, type FormEvent } from "react"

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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { apiRequest, getStoredAuth, type UserRole } from "@/lib/auth"

type ProfileApiResponse = {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  role: UserRole
  telephone: string | null
}

type ProfileFormValues = {
  username: string
  email: string
  first_name: string
  last_name: string
  telephone: string
}

type UserProfilePageProps = {
  title: string
  subtitle: string
  expectedRole: UserRole
}

const roleLabel: Record<UserRole, string> = {
  admin: "Administrateur",
  enseignant: "Enseignant",
  eleve: "Eleve",
  parent: "Parent",
  comptable: "Comptable",
}

export default function UserProfilePage({
  title,
  subtitle,
  expectedRole,
}: UserProfilePageProps) {
  const session = getStoredAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [profile, setProfile] = useState<ProfileApiResponse | null>(null)
  const [formValues, setFormValues] = useState<ProfileFormValues>({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    telephone: "",
  })

  const isWrongRole = session?.user.role !== expectedRole

  const fullName = useMemo(() => {
    const firstName = formValues.first_name.trim()
    const lastName = formValues.last_name.trim()
    return `${firstName} ${lastName}`.trim() || "Utilisateur"
  }, [formValues.first_name, formValues.last_name])

  useEffect(() => {
    async function loadProfile() {
      try {
        setIsLoading(true)
        setErrorMessage(null)
        const data = await apiRequest<ProfileApiResponse>("/auth/mon-profil/")
        setProfile(data)
        setFormValues({
          username: data.username ?? "",
          email: data.email ?? "",
          first_name: data.first_name ?? "",
          last_name: data.last_name ?? "",
          telephone: data.telephone ?? "",
        })
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Impossible de charger votre profil."
        )
      } finally {
        setIsLoading(false)
      }
    }

    loadProfile()
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!profile) {
      return
    }

    try {
      setIsSaving(true)
      setErrorMessage(null)
      setSuccessMessage(null)

      const payload = {
        username: formValues.username.trim(),
        email: formValues.email.trim(),
        first_name: formValues.first_name.trim(),
        last_name: formValues.last_name.trim(),
        role: profile.role,
        telephone: formValues.telephone.trim(),
      }

      const updated = await apiRequest<ProfileApiResponse>("/auth/mon-profil/", {
        method: "PUT",
        body: JSON.stringify(payload),
      })

      setProfile(updated)
      setFormValues({
        username: updated.username ?? "",
        email: updated.email ?? "",
        first_name: updated.first_name ?? "",
        last_name: updated.last_name ?? "",
        telephone: updated.telephone ?? "",
      })
      setSuccessMessage("Profil mis a jour avec succes.")
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "La mise a jour du profil a echoue."
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <SiteHeader title={title} />
        <main className="@container/main flex flex-1 flex-col gap-6 py-6">
          <section className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <CardTitle>{subtitle}</CardTitle>
                <CardDescription>
                  Consultez et mettez a jour vos informations personnelles.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 text-sm text-muted-foreground">
                <p>
                  Nom affiche: <span className="font-medium text-foreground">{fullName}</span>
                </p>
                <p>
                  Role:
                  {" "}
                  <Badge variant="outline">
                    {profile ? roleLabel[profile.role] : roleLabel[expectedRole]}
                  </Badge>
                </p>
                {isWrongRole ? (
                  <p className="text-destructive">
                    Votre session ne correspond pas a ce profil.
                  </p>
                ) : null}
              </CardContent>
            </Card>
          </section>

          <section className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <CardTitle>Informations du compte</CardTitle>
                <CardDescription>
                  Ces informations sont utilisees pour votre acces a la plateforme.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <p className="text-sm text-muted-foreground">Chargement du profil...</p>
                ) : (
                  <form className="grid gap-4" onSubmit={handleSubmit}>
                    <div className="grid gap-2">
                      <Label htmlFor="username">Nom d'utilisateur</Label>
                      <Input
                        id="username"
                        value={formValues.username}
                        onChange={(event) =>
                          setFormValues((previous) => ({
                            ...previous,
                            username: event.target.value,
                          }))
                        }
                        required
                      />
                    </div>

                    <div className="grid gap-2 md:grid-cols-2">
                      <div className="grid gap-2">
                        <Label htmlFor="first_name">Prenom</Label>
                        <Input
                          id="first_name"
                          value={formValues.first_name}
                          onChange={(event) =>
                            setFormValues((previous) => ({
                              ...previous,
                              first_name: event.target.value,
                            }))
                          }
                          required
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="last_name">Nom</Label>
                        <Input
                          id="last_name"
                          value={formValues.last_name}
                          onChange={(event) =>
                            setFormValues((previous) => ({
                              ...previous,
                              last_name: event.target.value,
                            }))
                          }
                          required
                        />
                      </div>
                    </div>

                    <div className="grid gap-2 md:grid-cols-2">
                      <div className="grid gap-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formValues.email}
                          onChange={(event) =>
                            setFormValues((previous) => ({
                              ...previous,
                              email: event.target.value,
                            }))
                          }
                          required
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="telephone">Telephone</Label>
                        <Input
                          id="telephone"
                          value={formValues.telephone}
                          onChange={(event) =>
                            setFormValues((previous) => ({
                              ...previous,
                              telephone: event.target.value,
                            }))
                          }
                          placeholder="Ex: +221 77 000 00 00"
                        />
                      </div>
                    </div>

                    {errorMessage ? (
                      <p className="text-sm text-destructive">{errorMessage}</p>
                    ) : null}
                    {successMessage ? (
                      <p className="text-sm text-emerald-600">{successMessage}</p>
                    ) : null}

                    <div className="flex justify-end">
                      <Button type="submit" disabled={isSaving || isWrongRole}>
                        {isSaving ? "Enregistrement..." : "Enregistrer les modifications"}
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          </section>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
