"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreHorizontal } from "lucide-react"

export type Eleve = {
  id: number
  nom: string
  matricule: string
  classe: string
  genre: "M" | "F"
  parent: string
  inscrit_le: string
}

export const eleveColumns: ColumnDef<Eleve>[] = [
  {
    accessorKey: "nom",
    header: "Nom",
  },
  {
    accessorKey: "matricule",
    header: "Matricule",
  },
  {
    accessorKey: "classe",
    header: "Classe",
  },
  {
    accessorKey: "genre",
    header: "Genre",
    cell: ({ row }) => {
      const genre = row.original.genre
      return (
        <Badge variant="outline">
          {genre === "M" ? "Garçon" : "Fille"}
        </Badge>
      )
    },
  },
  {
    accessorKey: "parent",
    header: "Parent",
  },
  {
    accessorKey: "inscrit_le",
    header: "Inscrit le",
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => {
      const eleve = row.original

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => console.log("Voir", eleve.id)}
            >
              Voir
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => console.log("Modifier", eleve.id)}
            >
              Modifier
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => console.log("Supprimer", eleve.id)}
              className="text-red-600"
            >
              Supprimer
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]