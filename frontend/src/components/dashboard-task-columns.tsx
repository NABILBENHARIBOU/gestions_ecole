import type { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2Icon } from "lucide-react"

export type DashboardTask = {
  id: number
  module: string
  sujet: string
  responsable: string
  echeance: string
  statut: "A faire" | "En cours" | "Pret"
}

const statusClass: Record<DashboardTask["statut"], string> = {
  "A faire": "border-amber-200 bg-amber-50 text-amber-700",
  "En cours": "border-blue-200 bg-blue-50 text-blue-700",
  Pret: "border-emerald-200 bg-emerald-50 text-emerald-700",
}

export const dashboardTaskColumns: ColumnDef<DashboardTask>[] = [
  { accessorKey: "module", header: "Module" },
  { accessorKey: "sujet", header: "Sujet" },
  { accessorKey: "responsable", header: "Responsable" },
  { accessorKey: "echeance", header: "Echeance" },
  {
    accessorKey: "statut",
    header: "Statut",
    cell: ({ row }) => {
      const statut = row.original.statut
      return (
        <Badge variant="outline" className={statusClass[statut]}>
          {statut === "Pret" && <CheckCircle2Icon className="size-3.5" />}
          {statut}
        </Badge>
      )
    },
  },
]