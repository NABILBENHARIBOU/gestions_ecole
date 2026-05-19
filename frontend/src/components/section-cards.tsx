"use client"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  BanknoteIcon,
  BookOpenCheckIcon,
  GraduationCapIcon,
  TrendingUpIcon,
  UsersRoundIcon,
} from "lucide-react"

const stats = [
  {
    label: "Eleves inscrits",
    value: "486",
    badge: "+18",
    icon: GraduationCapIcon,
    title: "Nouvelles inscriptions ce mois",
    description: "Repartition active sur 14 classes",
  },
  {
    label: "Enseignants",
    value: "32",
    badge: "96%",
    icon: UsersRoundIcon,
    title: "Couverture des matieres stable",
    description: "2 remplacements a confirmer",
  },
  {
    label: "Presence du jour",
    value: "92%",
    badge: "+4%",
    icon: BookOpenCheckIcon,
    title: "Assiduite en progression",
    description: "Retards signales en 3eme A",
  },
  {
    label: "Paiements recus",
    value: "8.4M",
    badge: "74%",
    icon: BanknoteIcon,
    title: "Frais scolaires suivis",
    description: "26 dossiers avec reste a payer",
  },
]

export function SectionCards() {
  return (
    <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <Card className="@container/card" key={stat.label}>
            <CardHeader>
              <CardDescription className="flex items-center gap-2">
                <Icon className="size-4 text-primary" />
                {stat.label}
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {stat.value}
              </CardTitle>
              <CardAction>
                <Badge variant="outline">
                  <TrendingUpIcon />
                  {stat.badge}
                </Badge>
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-col items-start gap-1.5 text-sm">
              <div className="line-clamp-1 flex gap-2 font-medium">
                {stat.title}
                <TrendingUpIcon className="size-4" />
              </div>
              <div className="text-muted-foreground">{stat.description}</div>
            </CardFooter>
          </Card>
        )
      })}
    </div>
  )
}
