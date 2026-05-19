import type { FormEvent } from "react"
import { useEffect, useMemo, useState } from "react"
import {
  FilePenLineIcon,
  Loader2Icon,
  RefreshCwIcon,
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

type Evaluation = {
  id: number
  titre: string
  description: string
  cours: {
    id: number
    matiere: { nom: string }
    classe: { nom: string }
  }
  date_evaluation: string
  coefficient: number
}

type Note = {
  id: number
  evaluation: number
  eleve: number
  note: number
  commentaire?: string
}

type NoteForm = {
  evaluation_id: string
  eleve_id: string
  note: string
  commentaire: string
}

const emptyForm: NoteForm = {
  evaluation_id: "",
  eleve_id: "",
  note: "",
  commentaire: "",
}

function getList<T>(response: ApiList<T>) {
  return Array.isArray(response) ? response : response.results
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("fr-FR").format(new Date(date))
}

export default function EnseignantNotes() {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [eleves, setEleves] = useState<Eleve[]>([])
  const [selectedEvaluation, setSelectedEvaluation] = useState<Evaluation | null>(null)
  const [form, setForm] = useState<NoteForm>(emptyForm)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)

  async function loadData() {
    setIsLoading(true)
    setError("")

    try {
      const [evaluationsResponse, notesResponse] = await Promise.all([
        apiRequest<ApiList<Evaluation>>("/notes/evaluations/"),
        apiRequest<ApiList<Note>>("/notes/liste/"),
      ])

      setEvaluations(getList(evaluationsResponse))
      setNotes(getList(notesResponse))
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

  async function loadElevesForEvaluation(evaluationId: number) {
    try {
      const response = await apiRequest<ApiList<Eleve>>(`/notes/evaluation/${evaluationId}/eleves/`)
      setEleves(getList(response))
    } catch {
      setEleves([])
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  function updateField<K extends keyof NoteForm>(field: K, value: NoteForm[K]) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function resetForm() {
    setSelectedEvaluation(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setIsFormOpen(false)
    setEleves([])
  }

  function startEnterNote(evaluation: Evaluation) {
    setSelectedEvaluation(evaluation)
    setForm({ ...emptyForm, evaluation_id: String(evaluation.id) })
    setError("")
    setSuccess("")
    setIsFormOpen(true)
    void loadElevesForEvaluation(evaluation.id)
  }

  function buildPayload() {
    return {
      evaluation_id: Number(form.evaluation_id),
      eleve_id: Number(form.eleve_id),
      note: parseFloat(form.note),
      commentaire: form.commentaire,
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setSuccess("")
    setIsSaving(true)

    try {
      await apiRequest<Note>("/notes/liste/", {
        method: "POST",
        body: JSON.stringify(buildPayload()),
      })
      setSuccess("Note enregistrée avec succès.")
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

  const notesByEvaluation = useMemo(() => {
    const grouped: Record<number, Note[]> = {}
    notes.forEach((note) => {
      if (!grouped[note.evaluation]) {
        grouped[note.evaluation] = []
      }
      grouped[note.evaluation].push(note)
    })
    return grouped
  }, [notes])

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <SiteHeader title="Gestion des notes" />
        <main className="@container/main flex flex-1 flex-col gap-6 py-6">
          <section className="px-4 lg:px-6">
            <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Saisie des notes</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                  Saisissez les notes de vos élèves pour les évaluations.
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
                <CardTitle>Évaluations</CardTitle>
                <CardDescription>
                  Sélectionnez une évaluation pour saisir les notes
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
                        <TableHead>Titre</TableHead>
                        <TableHead>Matière</TableHead>
                        <TableHead>Classe</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Coefficient</TableHead>
                        <TableHead>Notes saisies</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center">
                            <Loader2Icon className="mx-auto size-4 animate-spin" />
                          </TableCell>
                        </TableRow>
                      ) : evaluations.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center text-muted-foreground">
                            Aucune évaluation trouvée
                          </TableCell>
                        </TableRow>
                      ) : (
                        evaluations.map((evaluation) => {
                          const evaluationNotes = notesByEvaluation[evaluation.id] || []
                          const notesCount = evaluationNotes.length

                          return (
                            <TableRow key={evaluation.id}>
                              <TableCell className="font-medium">
                                {evaluation.titre}
                              </TableCell>
                              <TableCell>
                                {evaluation.cours.matiere.nom}
                              </TableCell>
                              <TableCell>
                                <Badge variant="secondary">{evaluation.cours.classe.nom}</Badge>
                              </TableCell>
                              <TableCell>{formatDate(evaluation.date_evaluation)}</TableCell>
                              <TableCell>{evaluation.coefficient}</TableCell>
                              <TableCell>{notesCount} notes</TableCell>
                              <TableCell>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => startEnterNote(evaluation)}
                                >
                                  <FilePenLineIcon className="size-4 mr-2" />
                                  Saisir notes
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
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>
                  Saisir une note - {selectedEvaluation?.titre}
                </DialogTitle>
                <DialogDescription>
                  Sélectionnez un élève et saisissez sa note.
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
                    <Label htmlFor="note">Note (/20)</Label>
                    <Input
                      id="note"
                      type="number"
                      min="0"
                      max="20"
                      step="0.25"
                      value={form.note}
                      onChange={(event) => updateField("note", event.target.value)}
                      placeholder="Ex: 15.5"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="commentaire">Commentaire (optionnel)</Label>
                    <Input
                      id="commentaire"
                      value={form.commentaire}
                      onChange={(event) => updateField("commentaire", event.target.value)}
                      placeholder="Commentaire sur la note"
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