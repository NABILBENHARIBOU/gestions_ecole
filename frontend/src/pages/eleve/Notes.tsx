import { useEffect, useState } from "react"
import {
  CalendarIcon,
  Loader2Icon,
  RefreshCwIcon,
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

type Note = {
  id: number
  evaluation: {
    id: number
    titre: string
    cours: {
      matiere: { nom: string }
    }
    date_evaluation: string
    coefficient: number
  }
  note: number
  commentaire?: string
}

function getList<T>(response: ApiList<T>) {
  return Array.isArray(response) ? response : response.results
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("fr-FR").format(new Date(date))
}

export default function EleveNotes() {
  const [notes, setNotes] = useState<Note[]>([])
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  async function loadData() {
    setIsLoading(true)
    setError("")

    try {
      const response = await apiRequest<ApiList<Note>>("/notes/mes-notes/")
      setNotes(getList(response))
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Chargement des notes impossible."
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  const moyenneGenerale = notes.length > 0
    ? (notes.reduce((sum, note) => sum + note.note * note.evaluation.coefficient, 0) /
       notes.reduce((sum, note) => sum + note.evaluation.coefficient, 0)).toFixed(2)
    : "0.00"

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <SiteHeader title="Mes notes" />
        <main className="@container/main flex flex-1 flex-col gap-6 py-6">
          <section className="px-4 lg:px-6">
            <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Mes résultats scolaires</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                  Consultez vos notes et évaluations pour suivre vos progrès.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Moyenne générale</p>
                  <p className="text-2xl font-bold">{moyenneGenerale}/20</p>
                </div>
                <Button variant="outline" onClick={() => void loadData()}>
                  <RefreshCwIcon className="size-4" />
                  Actualiser
                </Button>
              </div>
            </div>
          </section>

          <section className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <CardTitle>Mes notes</CardTitle>
                <CardDescription>
                  {notes.length} note{notes.length > 1 ? "s" : ""} enregistrée{notes.length > 1 ? "s" : ""}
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
                        <TableHead>Matière</TableHead>
                        <TableHead>Évaluation</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Note</TableHead>
                        <TableHead>Coefficient</TableHead>
                        <TableHead>Commentaire</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center">
                            <Loader2Icon className="mx-auto size-4 animate-spin" />
                          </TableCell>
                        </TableRow>
                      ) : notes.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground">
                            Aucune note trouvée
                          </TableCell>
                        </TableRow>
                      ) : (
                        notes.map((note) => (
                          <TableRow key={note.id}>
                            <TableCell className="font-medium">
                              {note.evaluation.cours.matiere.nom}
                            </TableCell>
                            <TableCell>{note.evaluation.titre}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <CalendarIcon className="size-4 text-muted-foreground" />
                                {formatDate(note.evaluation.date_evaluation)}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={note.note >= 10 ? "default" : "destructive"}
                                className="font-mono"
                              >
                                {note.note}/20
                              </Badge>
                            </TableCell>
                            <TableCell>{note.evaluation.coefficient}</TableCell>
                            <TableCell className="max-w-xs truncate">
                              {note.commentaire || "-"}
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