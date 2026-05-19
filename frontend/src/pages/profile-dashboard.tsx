import type { ComponentType } from "react"
import {
  ArrowRightIcon,
  CalendarDaysIcon,
  CheckCircle2Icon,
  ClockIcon,
  FileTextIcon,
} from "lucide-react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
} from "recharts"

import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { getStoredAuth } from "@/lib/auth"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

type DashboardMetric = {
  label: string
  value: string
  detail: string
  icon: ComponentType<{ className?: string }>
}

type DashboardAction = {
  label: string
  description: string
  url: string
}

type DashboardTask = {
  title: string
  meta: string
  status: string
}

type DashboardChart = {
  title: string
  description: string
  data: {
    label: string
    value: number
    secondary?: number
  }[]
}

type ProfileDashboardProps = {
  title: string
  subtitle: string
  description: string
  welcomeTitle: string
  welcomeMessage: string
  metrics: DashboardMetric[]
  actions: DashboardAction[]
  tasks: DashboardTask[]
  trendChart: DashboardChart
  distributionChart: DashboardChart
}

const trendChartConfig = {
  value: {
    label: "Principal",
    color: "var(--primary)",
  },
  secondary: {
    label: "Secondaire",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

const distributionChartConfig = {
  value: {
    label: "Total",
    color: "var(--primary)",
  },
} satisfies ChartConfig

const pieColors = [
  "var(--primary)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
]

export function ProfileDashboard({
  title,
  subtitle,
  description,
  welcomeTitle,
  welcomeMessage,
  metrics,
  actions,
  tasks,
  trendChart,
  distributionChart,
}: ProfileDashboardProps) {
  const session = getStoredAuth()
  const firstName = session?.user.name.split(" ").filter(Boolean).at(0)
  const greeting = firstName ? `${welcomeTitle}, ${firstName}` : welcomeTitle

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <SiteHeader title={title} />
        <main className="@container/main flex flex-1 flex-col gap-6 py-6">
          <section className="px-4 lg:px-6">
            <div className="flex flex-col gap-2 rounded-lg border bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{subtitle}</p>
                <h2 className="text-xl font-semibold">{greeting}</h2>
                <p className="mt-1 max-w-xl text-sm text-muted-foreground">
                  {welcomeMessage}
                </p>
              </div>
              <p className="max-w-xl text-sm text-muted-foreground">
                {description}
              </p>
            </div>
          </section>

          <section className="grid grid-cols-1 gap-4 px-4 lg:grid-cols-4 lg:px-6">
            {metrics.map((metric) => {
              const Icon = metric.icon

              return (
                <Card key={metric.label}>
                  <CardHeader>
                    <CardDescription className="flex items-center gap-2">
                      <Icon className="size-4 text-primary" />
                      {metric.label}
                    </CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums">
                      {metric.value}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    {metric.detail}
                  </CardContent>
                </Card>
              )
            })}
          </section>

          <section className="grid gap-4 px-4 lg:grid-cols-[1fr_1.35fr] lg:px-6">
            <Card>
              <CardHeader>
                <CardTitle>Actions rapides</CardTitle>
                <CardDescription>Acces direct aux pages utiles</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2">
                {actions.map((action) => (
                  <a
                    className="flex items-center justify-between rounded-md border px-3 py-2 text-sm transition-colors hover:bg-muted"
                    href={action.url}
                    key={action.label}
                  >
                    <span>
                      <span className="block font-medium">{action.label}</span>
                      <span className="block text-muted-foreground">
                        {action.description}
                      </span>
                    </span>
                    <ArrowRightIcon className="size-4 text-muted-foreground" />
                  </a>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Suivi du jour</CardTitle>
                <CardDescription>Elements a consulter en priorite</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3">
                {tasks.map((task) => (
                  <div
                    className="grid gap-1 rounded-md border px-3 py-2 text-sm sm:grid-cols-[1fr_auto] sm:items-center"
                    key={task.title}
                  >
                    <div className="flex min-w-0 items-start gap-2">
                      <CheckCircle2Icon className="mt-0.5 size-4 text-primary" />
                      <span className="min-w-0">
                        <span className="block truncate font-medium">
                          {task.title}
                        </span>
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <CalendarDaysIcon className="size-3.5" />
                          {task.meta}
                        </span>
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <ClockIcon className="size-3.5" />
                      {task.status}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>

          <section className="grid gap-4 px-4 lg:grid-cols-[1.35fr_1fr] lg:px-6">
            <Card>
              <CardHeader>
                <CardTitle>{trendChart.title}</CardTitle>
                <CardDescription>{trendChart.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={trendChartConfig}
                  className="h-[260px] w-full"
                >
                  <AreaChart data={trendChart.data}>
                    <defs>
                      <linearGradient id="fillTrendValue" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor="var(--color-value)"
                          stopOpacity={0.7}
                        />
                        <stop
                          offset="95%"
                          stopColor="var(--color-value)"
                          stopOpacity={0.08}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area
                      dataKey="value"
                      type="natural"
                      fill="url(#fillTrendValue)"
                      stroke="var(--color-value)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{distributionChart.title}</CardTitle>
                <CardDescription>
                  {distributionChart.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <ChartContainer
                  config={distributionChartConfig}
                  className="mx-auto h-[210px] w-full"
                >
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                    <Pie
                      data={distributionChart.data}
                      dataKey="value"
                      nameKey="label"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={2}
                    >
                      {distributionChart.data.map((entry, index) => (
                        <Cell
                          fill={pieColors[index % pieColors.length]}
                          key={entry.label}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <div className="grid gap-2">
                  {distributionChart.data.map((item, index) => (
                    <div
                      className="flex items-center justify-between text-sm"
                      key={item.label}
                    >
                      <span className="flex items-center gap-2 text-muted-foreground">
                        <span
                          className="size-2 rounded-sm"
                          style={{
                            backgroundColor:
                              pieColors[index % pieColors.length],
                          }}
                        />
                        {item.label}
                      </span>
                      <span className="font-medium tabular-nums">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="px-4 lg:px-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileTextIcon className="size-4 text-primary" />
                  Espace de travail
                </CardTitle>
                <CardDescription>
                  Cette page sert de base pour ajouter les listes, formulaires et
                  graphiques propres au profil.
                </CardDescription>
              </CardHeader>
            </Card>
          </section>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
