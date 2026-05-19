import { useEffect, useState } from "react"
import {
  CalendarIcon,
  CheckCircleIcon,
  Loader2Icon,
  RefreshCwIcon,
  XCircleIcon,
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

type Presence = {
  id: number
  seance: {
    cours: {
      matiere: { nom: string }
    }
    date_seance: string
    heure_debut: string
    heure_fin: string
  }
  statut: "P" | "A" | "R"
  commentaire?: string
}

function getList<T>(response: ApiList<T>) {
  return Array.isArray(response) ? response : response.results
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("fr-FR").format(new Date(date))
}

function getStatutLabel(statut: string) {
  switch (statut) {
    case "P":
      return "Présent"
    case "A":
      return "Absent"
    case "R":
      return "Retard"
    default:
      return statut
  }
}

function getStatutIcon(statut: string) {
  switch (statut) {
    case "P":
      return <CheckCircleIcon className="size-4 text-green-600" />
    case "A":
      return <XCircleIcon className="size-4 text-red-600" />
    case "R":
      return <CheckCircleIcon className="size-4 text-yellow-600" />
    default:
      return null
  }
}

function getStatutColor(statut: string) {
  switch (statut) {
    case "P":
      return "default"
    case "A":
      return "destructive"
    case "R":
      return "secondary"
    default:
      return "outline"
  }
}

export default function ElevePresences() {
  const [presences, setPresences] = useState<Presence[]>([])
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  async function loadData() {
    setIsLoading(true)
    setError("")

    try {
      const response = await apiRequest<ApiList<Presence>>("/presences/mes-presences/")
      setPresences(getList(response))
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Chargement des présences impossible."
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  const stats = presences.reduce(
    (acc, presence) => {
      acc.total++
      switch (presence.statut) {
        case "P":
          acc.present++
          break
        case "A":
          acc.absent++
          break
        case "R":
          acc.retard++
          break
      }
      return acc
    },
    { total: 0, present: 0, absent: 0, retard: 0 }
  )

  const tauxPresence = stats.total > 0 ? ((stats.present / stats.total) * 100).toFixed(1) : "0.0"

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <SiteHeader title="Mes présences" />
        <main className="@container/main flex flex-1 flex-col gap-6 py-6">
          <section className="px-4 lg:px-6">
            <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Suivi de mes présences</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                  Consultez votre assiduité et vos présences aux cours.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Taux de présence</p>
                  <p className="text-2xl font-bold">{tauxPresence}%</p>
                </div>
                <Button variant="outline" onClick={() => void loadData()}>
                  <RefreshCwIcon className="size-4" />
                  Actualiser
                </Button>
              </div>
            </div>
          </section>

          <section className="px-4 lg:px-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Présences</CardTitle>
                  <CheckCircleIcon className="size-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{stats.present}</div>
                  <p className="text-xs text-muted-foreground">
                    sur {stats.total} séances
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Absences</CardTitle>
                  <XCircleIcon className="size-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{stats.absent}</div>
                  <p className="text-xs text-muted-foreground">
                    sur {stats.total} séances
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Retards</CardTitle>
                  <CheckCircleIcon className="size-4 text-yellow-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-600">{stats.retard}</div>
                  <p className="text-xs text-muted-foreground">
                    sur {stats.total} séances
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <CardTitle>Détail des présences</CardTitle>
                <CardDescription>
                  Historique de vos présences aux cours
                </CardDescription>
              </CardHeader>
              <CardContent>
                {error ? (
                  <p className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {error}
                  </p>
                ) : null}

                <div className="overflow-hidden rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Matière</TableHead>
                        <TableHead>Horaire</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead>Commentaire</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center">
                            <Loader2Icon className="mx-auto size-4 animate-spin" />
                          </TableCell>
                        </TableRow>
                      ) : presences.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground">
                            Aucune présence trouvée
                          </TableCell>
                        </TableRow>
                      ) : (
                        presences.map((presence) => (
                          <TableRow key={presence.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <CalendarIcon className="size-4 text-muted-foreground" />
                                {formatDate(presence.seance.date_seance)}
                              </div>
                            </TableCell>
                            <TableCell className="font-medium">
                              {presence.seance.cours.matiere.nom}
                            </TableCell>
                            <TableCell>
                              {presence.seance.heure_debut} - {presence.seance.heure_fin}
                            </TableCell>
                            <TableCell>
                              <Badge variant={getStatutColor(presence.statut)}>
                                <div className="flex items-center gap-2">
                                  {getStatutIcon(presence.statut)}
                                  {getStatutLabel(presence.statut)}
                                </div>
                              </Badge>
                            </TableCell>
                            <TableCell className="max-w-xs truncate">
                              {presence.commentaire || "-"}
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
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}