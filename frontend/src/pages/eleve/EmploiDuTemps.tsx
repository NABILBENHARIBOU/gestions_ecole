import { useEffect, useState } from "react"
import {
  CalendarIcon,
  ClockIcon,
  Loader2Icon,
  RefreshCwIcon,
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

type Creneau = {
  id: number
  jour_semaine: number
  heure_debut: string
  heure_fin: string
  cours?: {
    id: number
    matiere?: { nom: string }
    enseignant?: {
      utilisateur?: {
        first_name?: string
        last_name?: string
      }
    }
  }
}

function getList<T>(response: ApiList<T>) {
  return Array.isArray(response) ? response : response.results
}

function formatTime(time: string) {
  return time.substring(0, 5) // HH:MM
}

function getJourSemaineLabel(jour: number) {
  const jours = [
    "Dimanche",
    "Lundi",
    "Mardi",
    "Mercredi",
    "Jeudi",
    "Vendredi",
    "Samedi"
  ]
  return jours[jour] || "Inconnu"
}

function groupByJour(creneaux: Creneau[]) {
  if (!creneaux || !Array.isArray(creneaux)) {
    return {}
  }

  const grouped: Record<string, Creneau[]> = {}
  
  creneaux.forEach((creneau) => {
    if (creneau && typeof creneau.jour_semaine === 'number') {
      const jour = String(creneau.jour_semaine)
      if (!grouped[jour]) {
        grouped[jour] = []
      }
      grouped[jour].push(creneau)
    }
  })

  // Trier par heure de début
  Object.keys(grouped).forEach((jour) => {
    if (grouped[jour] && Array.isArray(grouped[jour])) {
      grouped[jour].sort((a, b) =>
        a.heure_debut.localeCompare(b.heure_debut)
      )
    }
  })

  return grouped
}

function getEnseignantName(creneau: Creneau) {
  try {
    const first_name = creneau.cours?.enseignant?.utilisateur?.first_name || ""
    const last_name = creneau.cours?.enseignant?.utilisateur?.last_name || ""
    return `${first_name} ${last_name}`.trim() || "Enseignant"
  } catch {
    return "Enseignant"
  }
}

export default function EleveEmploiDuTemps() {
  const [creneaux, setCreneaux] = useState<Creneau[]>([])
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  async function loadData() {
    setIsLoading(true)
    setError("")

    try {
      const response = await apiRequest<ApiList<Creneau>>("/emploi_du_temps/mon-emploi-du-temps/")
      setCreneaux(getList(response))
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Chargement de l'emploi du temps impossible."
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  const creneauxGrouped = groupByJour(creneaux)

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <SiteHeader title="Mon emploi du temps" />
        <main className="@container/main flex flex-1 flex-col gap-6 py-6">
          <section className="px-4 lg:px-6">
            <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Emploi du temps de classe</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                  Consultez l'emploi du temps de votre classe pour la semaine.
                </p>
              </div>
              <Button variant="outline" onClick={() => void loadData()}>
                <RefreshCwIcon className="size-4" />
                Actualiser
              </Button>
            </div>
          </section>

          <section className="px-4 lg:px-6">
            {error ? (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-destructive">{error}</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((jour) => {
                  const jourCreneaux = creneauxGrouped[String(jour)] || []

                  return (
                    <Card key={jour} className="overflow-hidden">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-lg">
                          <CalendarIcon className="size-5" />
                          {getJourSemaineLabel(jour)}
                        </CardTitle>
                        <CardDescription>
                          {jourCreneaux.length} cours
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {isLoading ? (
                          <div className="flex justify-center py-4">
                            <Loader2Icon className="size-6 animate-spin" />
                          </div>
                        ) : jourCreneaux.length === 0 ? (
                          <p className="text-center text-muted-foreground py-4 text-sm">
                            Aucun cours
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {jourCreneaux.map((creneau) => (
                              <div
                                key={creneau.id}
                                className="p-2.5 rounded-md border border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800 hover:shadow-sm transition-shadow"
                              >
                                <div className="flex items-start gap-2">
                                  <ClockIcon className="size-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                                  <div className="flex-1 min-w-0">
                                    <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                                      {formatTime(creneau.heure_debut)} - {formatTime(creneau.heure_fin)}
                                    </div>
                                    <p className="font-medium text-sm mt-1">
                                      {creneau.cours?.matiere?.nom || "Cours"}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                      {getEnseignantName(creneau)}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </section>

          {/* Vue tableau hebdomadaire */}
          <section className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <CardTitle>Vue hebdomadaire détaillée</CardTitle>
                <CardDescription>
                  Tous vos cours de la semaine
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="font-semibold">Jour</TableHead>
                        <TableHead className="font-semibold">Horaire</TableHead>
                        <TableHead className="font-semibold">Matière</TableHead>
                        <TableHead className="font-semibold">Enseignant</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-6">
                            <Loader2Icon className="mx-auto size-4 animate-spin" />
                          </TableCell>
                        </TableRow>
                      ) : creneaux.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                            Aucun cours trouvé
                          </TableCell>
                        </TableRow>
                      ) : (
                        creneaux
                          .slice()
                          .sort((a, b) => {
                            const dayCompare = a.jour_semaine - b.jour_semaine
                            if (dayCompare !== 0) return dayCompare
                            return a.heure_debut.localeCompare(b.heure_debut)
                          })
                          .map((creneau) => (
                            <TableRow key={creneau.id} className="hover:bg-muted/50">
                              <TableCell className="font-medium">
                                {getJourSemaineLabel(creneau.jour_semaine)}
                              </TableCell>
                              <TableCell className="text-sm">
                                {formatTime(creneau.heure_debut)} - {formatTime(creneau.heure_fin)}
                              </TableCell>
                              <TableCell className="font-medium">
                                {creneau.cours?.matiere?.nom || "Cours"}
                              </TableCell>
                              <TableCell className="text-sm">
                                {getEnseignantName(creneau)}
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