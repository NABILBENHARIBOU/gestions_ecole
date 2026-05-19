import type { FormEvent } from "react"
import { useEffect, useMemo, useState } from "react"
import {
  CheckCircleIcon,
  ClipboardCheckIcon,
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

type Eleve = {
  id: number
  utilisateur: {
    id: number
    username: string
    email: string
    first_name: string
    last_name: string
  }
  matricule: string
}

type SeancePresence = {
  id: number
  cours: {
    id: number
    matiere: { nom: string }
    classe: { nom: string }
  }
  date_seance: string
  heure_debut: string
  heure_fin: string
}

type Presence = {
  id: number
  seance: number
  eleve: number
  statut: "P" | "A" | "R"
  commentaire?: string
}

type PresenceForm = {
  seance_id: string
  eleve_id: string
  statut: "P" | "A" | "R"
  commentaire: string
}

const emptyForm: PresenceForm = {
  seance_id: "",
  eleve_id: "",
  statut: "P",
  commentaire: "",
}

function getList<T>(response: ApiList<T>) {
  return Array.isArray(response) ? response : response.results
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("fr-FR").format(new Date(date))
}

export default function EnseignantPresences() {
  const [seances, setSeances] = useState<SeancePresence[]>([])
  const [presences, setPresences] = useState<Presence[]>([])
  const [eleves, setEleves] = useState<Eleve[]>([])
  const [selectedSeance, setSelectedSeance] = useState<SeancePresence | null>(null)
  const [form, setForm] = useState<PresenceForm>(emptyForm)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)

  async function loadData() {
    setIsLoading(true)
    setError("")

    try {
      const [seancesResponse, presencesResponse] = await Promise.all([
        apiRequest<ApiList<SeancePresence>>("/presences/seances/"),
        apiRequest<ApiList<Presence>>("/presences/liste/"),
      ])

      setSeances(getList(seancesResponse))
      setPresences(getList(presencesResponse))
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

  async function loadElevesForSeance(seanceId: number) {
    try {
      const response = await apiRequest<ApiList<Eleve>>(`/presences/seance/${seanceId}/eleves/`)
      setEleves(getList(response))
    } catch {
      setEleves([])
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  function updateField<K extends keyof PresenceForm>(field: K, value: PresenceForm[K]) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function resetForm() {
    setSelectedSeance(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(false)
    setEleves([])
  }

  function startMarkPresence(seance: SeancePresence) {
    setSelectedSeance(seance)
    setForm({ ...emptyForm, seance_id: String(seance.id) })
    setError("")
    setSuccess("")
    setIsFormOpen(true)
    void loadElevesForSeance(seance.id)
  }

  function buildPayload() {
    return {
      seance_id: Number(form.seance_id),
      eleve_id: Number(form.eleve_id),
      statut: form.statut,
      commentaire: form.commentaire,
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setSuccess("")
    setIsSaving(true)

    try {
      await apiRequest<Presence>("/presences/liste/", {
        method: "POST",
        body: JSON.stringify(buildPayload()),
      })
      setSuccess("Présence enregistrée avec succès.")
      resetForm()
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

  const presencesBySeance = useMemo(() => {
    const grouped: Record<number, Presence[]> = {}
    presences.forEach((presence) => {
      if (!grouped[presence.seance]) {
        grouped[presence.seance] = []
      }
      grouped[presence.seance].push(presence)
    })
    return grouped
  }, [presences])

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <SiteHeader title="Gestion des présences" />
        <main className="@container/main flex flex-1 flex-col gap-6 py-6">
          <section className="px-4 lg:px-6">
            <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Feuilles de présence</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                  Marquez les présences de vos élèves par séance.
                </p>
              </div>
              <Button variant="outline" onClick={() => void loadData()}>
                <RefreshCwIcon className="size-4" />
                Actualiser
              </Button>
            </div>
          </section>

          <section className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <CardTitle>Séances de cours</CardTitle>
                <CardDescription>
                  Sélectionnez une séance pour marquer les présences
                </CardDescription>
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
                        <TableHead>Date</TableHead>
                        <TableHead>Matière</TableHead>
                        <TableHead>Classe</TableHead>
                        <TableHead>Horaire</TableHead>
                        <TableHead>Présences</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center">
                            <Loader2Icon className="mx-auto size-4 animate-spin" />
                          </TableCell>
                        </TableRow>
                      ) : seances.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground">
                            Aucune séance trouvée
                          </TableCell>
                        </TableRow>
                      ) : (
                        seances.map((seance) => {
                          const seancePresences = presencesBySeance[seance.id] || []
                          const presentCount = seancePresences.filter(p => p.statut === "P").length
                          const totalPresences = seancePresences.length

                          return (
                            <TableRow key={seance.id}>
                              <TableCell>{formatDate(seance.date_seance)}</TableCell>
                              <TableCell className="font-medium">
                                {seance.cours.matiere.nom}
                              </TableCell>
                              <TableCell>
                                <Badge variant="secondary">{seance.cours.classe.nom}</Badge>
                              </TableCell>
                              <TableCell>
                                {seance.heure_debut} - {seance.heure_fin}
                              </TableCell>
                              <TableCell>
                                {totalPresences > 0 ? `${presentCount}/${totalPresences}` : "Non saisie"}
                              </TableCell>
                              <TableCell>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => startMarkPresence(seance)}
                                >
                                  <ClipboardCheckIcon className="size-4 mr-2" />
                                  Marquer présences
                                </Button>
                              </TableCell>
                            </TableRow>
                          )
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </section>

          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  Marquer les présences - {selectedSeance?.cours.matiere.nom} ({selectedSeance?.cours.classe.nom})
                </DialogTitle>
                <DialogDescription>
                  Sélectionnez un élève et marquez sa présence.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="eleve">Élève</Label>
                    <Select
                      value={form.eleve_id}
                      onValueChange={(value) => updateField("eleve_id", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez un élève" />
                      </SelectTrigger>
                      <SelectContent>
                        {eleves.map((eleve) => (
                          <SelectItem key={eleve.id} value={String(eleve.id)}>
                            {eleve.utilisateur.first_name} {eleve.utilisateur.last_name} ({eleve.matricule})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="statut">Statut</Label>
                    <Select
                      value={form.statut}
                      onValueChange={(value: "P" | "A" | "R") => updateField("statut", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="P">
                          <div className="flex items-center gap-2">
                            <CheckCircleIcon className="size-4 text-green-600" />
                            Présent
                          </div>
                        </SelectItem>
                        <SelectItem value="A">
                          <div className="flex items-center gap-2">
                            <XCircleIcon className="size-4 text-red-600" />
                            Absent
                          </div>
                        </SelectItem>
                        <SelectItem value="R">
                          <div className="flex items-center gap-2">
                            <CheckCircleIcon className="size-4 text-yellow-600" />
                            Retard
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="commentaire">Commentaire (optionnel)</Label>
                    <Input
                      id="commentaire"
                      value={form.commentaire}
                      onChange={(event) => updateField("commentaire", event.target.value)}
                      placeholder="Commentaire sur la présence"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Annuler
                  </Button>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? (
                      <Loader2Icon className="size-4 animate-spin" />
                    ) : null}
                    Enregistrer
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