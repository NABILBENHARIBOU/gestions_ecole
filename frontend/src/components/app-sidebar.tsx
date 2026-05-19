"use client"

import * as React from "react"

import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import { getDashboardPath, getStoredAuth, type UserRole } from "@/lib/auth"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  BanknoteIcon,
  BookOpenCheckIcon,
  CalendarClockIcon,
  CalendarDaysIcon,
  ClockIcon,
  ClipboardCheckIcon,
  ClipboardListIcon,
  FilePenLineIcon,
  GraduationCapIcon,
  HelpCircleIcon,
  LayoutDashboardIcon,
  MessageSquareIcon,
  ReceiptTextIcon,
  SchoolIcon,
  Settings2Icon,
  UsersRoundIcon,
  WalletCardsIcon,
} from "lucide-react"

type NavMainItem = {
  title: string
  url: string
  icon: React.ReactNode
  isActive?: boolean
  items?: {
    title: string
    url: string
  }[]
}

type ProjectItem = {
  name: string
  url: string
  icon: React.ReactNode
}

const data = {
  user: {
    name: "Admin Ecole",
    email: "admin@gestion-ecole.local",
    avatar: "/avatars/admin.jpg",
  },
  navMain: [
    {
      title: "Tableau de bord",
      url: "/admin",
      icon: <LayoutDashboardIcon />,
      isActive: true,
      items: [
        { title: "Administrateur", url: "/admin" },
        { title: "Enseignant", url: "/enseignant" },
        { title: "Eleve", url: "/eleve" },
        { title: "Parent", url: "/parent" },
        { title: "Comptable", url: "/comptable" },
      ],
    },
    {
      title: "Scolarite",
      url: "/admin/eleves",
      icon: <GraduationCapIcon />,
      items: [
        { title: "Eleves", url: "/admin/eleves" },
        { title: "Parents", url: "/admin/parents" },
        { title: "Classes", url: "/admin/classes" },
        { title: "Annees scolaires", url: "/admin/annees-scolaires" },
      ],
    },
    {
      title: "Pedagogie",
      url: "/admin/enseignants/",
      icon: <BookOpenCheckIcon />,
      items: [
        { title: "Enseignants", url: "/admin/enseignants" },
        { title: "Matieres", url: "/admin/matieres" },
        { title: "Cours", url: "/admin/cours" },
        { title: "Evaluations", url: "/admin/notes/evaluation/" },
        { title: "Notes", url: "/admin/notes/note/" },
      ],
    },
    {
      title: "Presences",
      url: "/admin/presences/",
      icon: <ClipboardCheckIcon />,
      items: [
        { title: "Feuilles de presence", url: "/admin/presences/presence/" },
        { title: "Seances", url: "/admin/presences/seancepresence/" },
      ],
    },
    {
      title: "Emploi du temps",
      url: "/admin/emplois-du-temps",
      icon: <CalendarClockIcon />,
      items: [
        { title: "Creneaux", url: "/admin/emplois-du-temps" },
      ],
    },
    {
      title: "Paiements",
      url: "/admin/paiements/",
      icon: <WalletCardsIcon />,
      items: [
        { title: "Gestion des paiements", url: "/admin/paiements" },
        { title: "Paiements", url: "/admin/paiements/paiement/" },
        { title: "Types de frais", url: "/admin/paiements/typefrais/" },
      ],
    },
    {
      title: "Administration",
      url: "/admin/authentification/",
      icon: <Settings2Icon />,
      items: [
        { title: "Utilisateurs", url: "/admin/authentification/utilisateur/" },
        { title: "Comptables", url: "/admin/comptables" },
        { title: "Roles", url: "/admin/auth/group/" },
      ],
    },
  ],
  navSecondary: [
    {
      title: "Aide",
      url: "#",
      icon: <HelpCircleIcon />,
    },
    {
      title: "Messages",
      url: "#",
      icon: <MessageSquareIcon />,
    },
  ],
  projects: [
    {
      name: "Presences",
      url: "/admin/presences/presence/",
      icon: <ClipboardListIcon />,
    },
    {
          name: "Seances",
      url: "/admin/presences/seancepresence/",
      icon: <ClockIcon />,
    },
    {
      name: "Paiements",
      url: "/admin/paiements/paiement/",
      icon: <BanknoteIcon />,
    },
    {
      name: "Types de frais",
      url: "/admin/paiements/typefrais/",
      icon: <ReceiptTextIcon />,
    },
    {
      name: "Emploi du temps",
      url: "/admin/emplois-du-temps",
      icon: <CalendarDaysIcon />,
    },
    {
      name: "Utilisateurs",
      url: "/admin/authentification/utilisateur/",
      icon: <UsersRoundIcon />,
    },
    {
      name: "Comptables",
      url: "/admin/comptables",
      icon: <WalletCardsIcon />,
    },
  ],
}

const dashboardsByRole: Record<UserRole, { title: string; url: string }[]> = {
  admin: [
    { title: "Administrateur", url: "/admin" },
    { title: "Enseignant", url: "/enseignant" },
    { title: "Eleve", url: "/eleve" },
    { title: "Parent", url: "/parent" },
    { title: "Comptable", url: "/comptable" },
  ],
  enseignant: [{ title: "Enseignant", url: "/enseignant" }],
  eleve: [{ title: "Eleve", url: "/eleve" }],
  parent: [{ title: "Parent", url: "/parent" }],
  comptable: [{ title: "Comptable", url: "/comptable" }],
}

function getNavigationForRole(role: UserRole): {
  navMain: NavMainItem[]
  projects: ProjectItem[]
} {
  if (role === "admin") {
    return data
  }

  const dashboard = {
    title: "Tableau de bord",
    url: getDashboardPath(role),
    icon: <LayoutDashboardIcon />,
    isActive: true,
    items: dashboardsByRole[role],
  }

  if (role === "eleve") {
    return {
      navMain: [
        dashboard,
        {
          title: "Mes cours",
          url: "/eleve/emploi-du-temps",
          icon: <BookOpenCheckIcon />,
          items: [
            { title: "Emploi du temps", url: "/eleve/emploi-du-temps" },
            { title: "Matieres", url: "/eleve" },
          ],
        },
        {
          title: "Mon suivi",
          url: "/eleve/notes",
          icon: <ClipboardCheckIcon />,
          items: [
            { title: "Notes", url: "/eleve/notes" },
            { title: "Presences", url: "/eleve/presences" },
          ],
        },
      ],
      projects: [
        {
          name: "Mes notes",
          url: "/eleve/notes",
          icon: <BookOpenCheckIcon />,
        },
        {
          name: "Mes presences",
          url: "/eleve/presences",
          icon: <ClipboardListIcon />,
        },
        {
          name: "Emploi du temps",
          url: "/eleve/emploi-du-temps",
          icon: <CalendarDaysIcon />,
        },
      ],
    }
  }

  if (role === "parent") {
    return {
      navMain: [
        dashboard,
        {
          title: "Mes enfants",
          url: "/parent",
          icon: <GraduationCapIcon />,
          items: [
            { title: "Notes", url: "/parent" },
            { title: "Presences", url: "/parent" },
            { title: "Emploi du temps", url: "/parent" },
          ],
        },
        {
          title: "Paiements",
          url: "/parent/paiements",
          icon: <WalletCardsIcon />,
          items: [
            { title: "Situation des frais", url: "/parent/paiements" },
            { title: "Historique", url: "/parent/paiements" },
          ],
        },
      ],
      projects: [
        {
          name: "Notes",
          url: "/parent",
          icon: <BookOpenCheckIcon />,
        },
        {
          name: "Presences",
          url: "/parent",
          icon: <ClipboardListIcon />,
        },
        {
          name: "Paiements",
          url: "/parent/paiements",
          icon: <BanknoteIcon />,
        },
      ],
    }
  }

  if (role === "enseignant") {
    return {
      navMain: [
        dashboard,
        {
          title: "Mes cours",
          url: "/enseignant/cours",
          icon: <BookOpenCheckIcon />,
          items: [
            { title: "Gestion des cours", url: "/enseignant/cours" },
            { title: "Saisie des notes", url: "/enseignant/notes" },
          ],
        },
        {
          title: "Presences",
          url: "/enseignant/presences",
          icon: <ClipboardCheckIcon />,
          items: [
            { title: "Marquer les présences", url: "/enseignant/presences" },
          ],
        },
        {
          title: "Emploi du temps",
          url: "/enseignant/emploi-du-temps",
          icon: <CalendarClockIcon />,
          items: [
            { title: "Mon planning", url: "/enseignant/emploi-du-temps" },
          ],
        },
      ],
      projects: [
        {
          name: "Mes cours",
          url: "/enseignant/cours",
          icon: <BookOpenCheckIcon />,
        },
        {
          name: "Saisie présences",
          url: "/enseignant/presences",
          icon: <ClipboardListIcon />,
        },
        {
          name: "Saisie notes",
          url: "/enseignant/notes",
          icon: <FilePenLineIcon />,
        },
        {
          name: "Emploi du temps",
          url: "/enseignant/emploi-du-temps",
          icon: <CalendarDaysIcon />,
        },
      ],
    }
  }

  if (role === "comptable") {
    return {
      navMain: [
        dashboard,
        {
          title: "Paiements",
          url: "/comptable/paiements",
          icon: <WalletCardsIcon />,
          items: [
            { title: "Paiements", url: "/comptable/paiements" },
            { title: "Types de frais", url: "/comptable/types-frais" },
          ],
        },
      ],
      projects: [
        {
          name: "Paiements",
          url: "/comptable/paiements",
          icon: <BanknoteIcon />,
        },
        {
          name: "Types de frais",
          url: "/comptable/types-frais",
          icon: <ReceiptTextIcon />,
        },
      ],
    }
  }

  return {
    navMain: [
      dashboard,
      data.navMain[1],
      data.navMain[5],
    ],
    projects: [
      {
        name: "Paiements",
        url: "/admin/paiements/paiement/",
        icon: <BanknoteIcon />,
      },
      {
        name: "Types de frais",
        url: "/admin/paiements/typefrais/",
        icon: <ReceiptTextIcon />,
      },
      {
        name: "Eleves",
        url: "/admin/eleves",
        icon: <GraduationCapIcon />,
      },
    ],
  }
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const session = getStoredAuth()
  const role = session?.user.role ?? "admin"
  const navigation = getNavigationForRole(role)
  const user = session
    ? {
        name: session.user.name,
        email: session.user.role,
        avatar: "/avatars/admin.jpg",
      }
    : data.user

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href={getDashboardPath(role)}>
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <SchoolIcon className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-bold text">GSD</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navigation.navMain} />
        <NavProjects projects={navigation.projects} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
