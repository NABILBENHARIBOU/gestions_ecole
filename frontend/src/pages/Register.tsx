import type { FormEvent, ReactNode } from "react"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  AtSignIcon,
  GraduationCapIcon,
  IdCardIcon,
  LockIcon,
  MailIcon,
  PhoneIcon,
  ShieldCheckIcon,
  UserIcon,
  UserPlusIcon,
  UsersRoundIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { register, type UserRole } from "@/lib/auth"

type PublicRole = Extract<UserRole, "eleve" | "parent">
type FieldIconProps = {
  children: ReactNode
}

function FieldIcon({ children }: FieldIconProps) {
  return (
    <div className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-muted-foreground">
      {children}
    </div>
  )
}

export default function Register() {
  const navigate = useNavigate()
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [telephone, setTelephone] = useState("")
  const [role, setRole] = useState<PublicRole>("eleve")
  const [password, setPassword] = useState("")
  const [passwordConfirmation, setPasswordConfirmation] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [step, setStep] = useState(1)

  function handleNextStep(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setStep(2)
  }

  async function handleCreateAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")

    if (password !== passwordConfirmation) {
      setError("Les mots de passe ne correspondent pas.")
      return
    }

    setIsLoading(true)

    try {
      await register({
        username,
        email,
        firstName,
        lastName,
        password,
        passwordConfirmation,
        role,
        telephone,
      })
      navigate("/login", { replace: true })
    } catch (registerError) {
      setError(
        registerError instanceof Error
          ? registerError.message
          : "Inscription impossible pour le moment."
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-muted/30 px-4 py-8">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-primary-foreground">
            <GraduationCapIcon className="size-5" />
            <span className="text-sm font-bold tracking-normal">GSD</span>
          </div>
          <CardTitle>Creer un compte</CardTitle>
          <CardDescription>
            Inscription reservee aux eleves et parents
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-5 grid grid-cols-2 gap-2 text-sm">
            <div
              className={
                step === 1
                  ? "rounded-md bg-primary px-3 py-2 text-primary-foreground"
                  : "rounded-md border px-3 py-2 text-muted-foreground"
              }
            >
              1. Informations
            </div>
            <div
              className={
                step === 2
                  ? "rounded-md bg-primary px-3 py-2 text-primary-foreground"
                  : "rounded-md border px-3 py-2 text-muted-foreground"
              }
            >
              2. Securite
            </div>
          </div>

          <form
            className="grid gap-4"
            onSubmit={step === 1 ? handleNextStep : handleCreateAccount}
          >
            {step === 1 ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="first-name">Prenom</Label>
                    <div className="relative">
                      <FieldIcon>
                        <UserIcon className="size-4" />
                      </FieldIcon>
                      <Input
                        id="first-name"
                        className="pl-9"
                        value={firstName}
                        onChange={(event) => setFirstName(event.target.value)}
                        autoComplete="given-name"
                        required
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="last-name">Nom</Label>
                    <div className="relative">
                      <FieldIcon>
                        <IdCardIcon className="size-4" />
                      </FieldIcon>
                      <Input
                        id="last-name"
                        className="pl-9"
                        value={lastName}
                        onChange={(event) => setLastName(event.target.value)}
                        autoComplete="family-name"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="username">Nom d'utilisateur</Label>
                    <div className="relative">
                      <FieldIcon>
                        <AtSignIcon className="size-4" />
                      </FieldIcon>
                      <Input
                        id="username"
                        className="pl-9"
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        autoComplete="username"
                        required
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <FieldIcon>
                        <MailIcon className="size-4" />
                      </FieldIcon>
                      <Input
                        id="email"
                        className="pl-9"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        autoComplete="email"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="telephone">Telephone</Label>
                    <div className="relative">
                      <FieldIcon>
                        <PhoneIcon className="size-4" />
                      </FieldIcon>
                      <Input
                        id="telephone"
                        className="pl-9"
                        value={telephone}
                        onChange={(event) => setTelephone(event.target.value)}
                        autoComplete="tel"
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="role">Profil</Label>
                    <Select
                      value={role}
                      onValueChange={(value) => setRole(value as PublicRole)}
                    >
                      <SelectTrigger id="role" className="w-full pl-2.5">
                        <UsersRoundIcon className="size-4 text-muted-foreground" />
                        <SelectValue placeholder="Choisir un profil" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="eleve">Eleve</SelectItem>
                        <SelectItem value="parent">Parent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-md border bg-muted/40 px-3 py-2 text-sm">
                  <span className="block font-medium">
                    {firstName} {lastName}
                  </span>
                  <span className="block text-muted-foreground">
                    {email} - {role === "eleve" ? "Eleve" : "Parent"}
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="password">Mot de passe</Label>
                    <div className="relative">
                      <FieldIcon>
                        <LockIcon className="size-4" />
                      </FieldIcon>
                      <Input
                        id="password"
                        className="pl-9"
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        autoComplete="new-password"
                        minLength={8}
                        required
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="password-confirmation">Confirmation</Label>
                    <div className="relative">
                      <FieldIcon>
                        <ShieldCheckIcon className="size-4" />
                      </FieldIcon>
                      <Input
                        id="password-confirmation"
                        className="pl-9"
                        type="password"
                        value={passwordConfirmation}
                        onChange={(event) =>
                          setPasswordConfirmation(event.target.value)
                        }
                        autoComplete="new-password"
                        minLength={8}
                        required
                      />
                    </div>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground">
                  Le mot de passe doit contenir au moins 8 caracteres.
                </p>
              </>
            )}

            {error ? (
              <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            ) : null}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (step === 1) {
                    navigate("/")
                    return
                  }

                  setError("")
                  setStep(1)
                }}
              >
                <ArrowLeftIcon className="size-4" />
                {step === 1 ? "Annuler" : "Retour"}
              </Button>

              {step === 1 ? (
                <Button type="submit">
                  Suivant
                  <ArrowRightIcon className="size-4" />
                </Button>
              ) : (
                <Button type="submit" disabled={isLoading}>
                  <UserPlusIcon className="size-4" />
                  {isLoading ? "Creation..." : "Creer le compte"}
                </Button>
              )}
            </div>
          </form>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            Deja inscrit ?{" "}
            <Link className="font-medium text-primary hover:underline" to="/login">
              Se connecter
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  )
}
