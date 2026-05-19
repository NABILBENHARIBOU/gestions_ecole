import { Link } from "react-router-dom"
import {
  ArrowRightIcon,
  BookOpenCheckIcon,
  CalendarClockIcon,
  GraduationCapIcon,
  LandmarkIcon,
  LibraryBigIcon,
  NotebookTabsIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UsersRoundIcon,
  WalletCardsIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const profileLinks = [
  {
    title: "Eleves",
    description:
      "Consultation des cours, notes, presences, evaluations et emploi du temps.",
    icon: <GraduationCapIcon className="size-5" />,
  },
  {
    title: "Parents",
    description:
      "Suivi des enfants, situation des frais, presences et informations scolaires.",
    icon: <UsersRoundIcon className="size-5" />,
  },
  {
    title: "Equipe scolaire",
    description:
      "Gestion des eleves, enseignants, classes, matieres, paiements et rapports.",
    icon: <ShieldCheckIcon className="size-5" />,
  },
]

const modules = [
  { label: "Pedagogie", icon: <BookOpenCheckIcon className="size-4" /> },
  { label: "Presences", icon: <CalendarClockIcon className="size-4" /> },
  { label: "Paiements", icon: <WalletCardsIcon className="size-4" /> },
  { label: "Administration", icon: <LandmarkIcon className="size-4" /> },
]

const schoolHighlights = [
  {
    title: "Encadrement scolaire",
    description:
      "Une organisation centree sur le suivi regulier des eleves et la communication avec les familles.",
    icon: <NotebookTabsIcon className="size-5" />,
  },
  {
    title: "Vie pedagogique",
    description:
      "Les enseignants disposent d'un espace pour structurer les cours, les evaluations et les notes.",
    icon: <LibraryBigIcon className="size-5" />,
  },
  {
    title: "Gestion claire",
    description:
      "L'administration garde une vue precise sur les inscriptions, les presences et les operations financieres.",
    icon: <SparklesIcon className="size-5" />,
  },
]

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="relative min-h-[88svh] overflow-hidden">
        <img
          className="absolute inset-0 h-full w-full object-cover"
          src="/images/djitihad.jpg"
          alt=""
        />
        <div className="absolute inset-0 bg-black/55" />

        <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
          <Link to="/" className="flex items-center gap-2 text-white">
            <span className="flex size-9 items-center justify-center rounded-lg bg-white text-primary">
              <GraduationCapIcon className="size-5" />
            </span>
            <span className="text-base font-bold tracking-normal">
              Groupe Scolaire Djitihad
            </span>
          </Link>

          <nav className="flex items-center gap-2">
            <Button variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20" asChild>
              <Link to="/login">Connexion</Link>
            </Button>
            <Button className="bg-white text-primary hover:bg-white/90" asChild>
              <Link to="/register">Inscription</Link>
            </Button>
          </nav>
        </header>

        <div className="relative z-10 mx-auto flex min-h-[calc(88svh-5rem)] w-full max-w-6xl items-center px-4 pb-14 pt-8 sm:px-6">
          <div className="max-w-3xl text-white">
            <Badge className="mb-5 border-white/20 bg-white/15 text-white" variant="outline">
              Groupe Scolaire Djitihad (GSD)
            </Badge>
            <h1 className="max-w-2xl text-4xl font-bold tracking-normal sm:text-5xl lg:text-6xl">
              Une ecole organisee, proche des eleves et des familles
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/85 sm:text-lg">
              Le Groupe Scolaire Djitihad accompagne chaque eleve avec un suivi
              serieux, une communication claire et une plateforme digitale qui
              relie l'administration, les enseignants, les parents et les eleves.
            </p>
            <div className="mt-6 grid max-w-2xl gap-3 text-sm text-white/90 sm:grid-cols-3">
              <div className="rounded-lg border border-white/20 bg-white/10 px-4 py-3">
                Suivi scolaire
              </div>
              <div className="rounded-lg border border-white/20 bg-white/10 px-4 py-3">
                Communication famille
              </div>
              <div className="rounded-lg border border-white/20 bg-white/10 px-4 py-3">
                Gestion moderne
              </div>
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" className="bg-white text-primary hover:bg-white/90" asChild>
                <Link to="/login">
                  Acceder a mon espace
                  <ArrowRightIcon className="size-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                asChild
              >
                <Link to="/register">Creer un compte</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <Badge variant="secondary" className="mb-4 rounded-lg">
            Notre etablissement
          </Badge>
          <h2 className="text-3xl font-semibold tracking-normal">
            Bienvenue au Groupe Scolaire Djitihad
          </h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            GSD met l'accent sur la discipline, le travail, le respect et
            l'accompagnement de chaque apprenant. La plateforme facilite le
            quotidien scolaire en donnant a chaque profil un acces direct aux
            informations qui le concernent.
          </p>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Les eleves consultent leur progression, les parents suivent la
            scolarite de leurs enfants, les enseignants organisent les activites
            pedagogiques et l'administration pilote l'ensemble de l'ecole.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {schoolHighlights.map((item) => (
            <article key={item.title} className="rounded-lg border bg-card p-5 shadow-sm">
              <div className="mb-4 flex size-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                {item.icon}
              </div>
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-8 sm:px-6 md:grid-cols-3">
        {profileLinks.map((item) => (
          <article key={item.title} className="rounded-lg border bg-card p-5 shadow-sm">
            <div className="mb-4 flex size-10 items-center justify-center rounded-md bg-primary/10 text-primary">
              {item.icon}
            </div>
            <h2 className="text-lg font-semibold">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {item.description}
            </p>
          </article>
        ))}
      </section>

      <section className="border-y bg-muted/35">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold">
              Tout le suivi scolaire, sans dispersion.
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Les modules essentiels restent accessibles depuis un tableau de bord
              adapte a chaque profil du Groupe Scolaire Djitihad.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {modules.map((module) => (
              <Badge key={module.label} variant="secondary" className="h-8 gap-2 rounded-lg px-3">
                {module.icon}
                {module.label}
              </Badge>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">
            Accedez a votre espace GSD
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Connectez-vous pour consulter vos informations scolaires ou creez un
            compte si vous etes eleve ou parent.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild>
            <Link to="/login">
              Connexion
              <ArrowRightIcon className="size-4" />
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/register">Inscription</Link>
          </Button>
        </div>
      </section>
    </main>
  )
}
