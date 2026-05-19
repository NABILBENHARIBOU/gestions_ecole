export type UserRole = "admin" | "enseignant" | "eleve" | "parent" | "comptable"

export type AuthSession = {
  access: string
  refresh: string
  user: {
    id: number
    name: string
    role: UserRole
    identifier: string
  }
}

type LoginResponse = {
  access: string
  refresh: string
  role: UserRole
  nom_complet: string
  id: number
}

type RegisterPayload = {
  username: string
  email: string
  firstName: string
  lastName: string
  password: string
  passwordConfirmation: string
  role: Extract<UserRole, "eleve" | "parent">
  telephone: string
}

const AUTH_STORAGE_KEY = "gestion_ecole_auth"
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api"

const DASHBOARD_PATHS: Record<UserRole, string> = {
  admin: "/admin",
  enseignant: "/enseignant",
  eleve: "/eleve",
  parent: "/parent",
  comptable: "/comptable",
}

const PROFILE_PATHS: Record<UserRole, string> = {
  admin: "/admin/profil",
  enseignant: "/enseignant/profil",
  eleve: "/eleve/profil",
  parent: "/parent/profil",
  comptable: "/comptable/profil",
}

export function getDashboardPath(role: UserRole) {
  return DASHBOARD_PATHS[role]
}

export function getProfilePath(role: UserRole) {
  return PROFILE_PATHS[role]
}

export function getStoredAuth(): AuthSession | null {
  const rawSession = localStorage.getItem(AUTH_STORAGE_KEY)

  if (!rawSession) {
    return null
  }

  try {
    return JSON.parse(rawSession) as AuthSession
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    return null
  }
}

export function storeAuth(session: AuthSession) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
}

export function clearAuth() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
}

export async function login(identifier: string, password: string) {
  const response = await fetch(`${API_BASE_URL}/auth/connexion/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username: identifier,
      password,
    }),
  })

  if (!response.ok) {
    throw new Error("Identifiants incorrects.")
  }

  const data = (await response.json()) as LoginResponse
  const session: AuthSession = {
    access: data.access,
    refresh: data.refresh,
    user: {
      id: data.id,
      name: data.nom_complet || identifier,
      role: data.role,
      identifier,
    },
  }

  storeAuth(session)
  return session
}

export async function register(payload: RegisterPayload) {
  const response = await fetch(`${API_BASE_URL}/auth/inscription/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username: payload.username,
      email: payload.email,
      first_name: payload.firstName,
      last_name: payload.lastName,
      mot_de_passe: payload.password,
      confirmation_mot_de_passe: payload.passwordConfirmation,
      role: payload.role,
      telephone: payload.telephone,
    }),
  })

  if (!response.ok) {
    const errorData = (await response.json().catch(() => null)) as
      | Record<string, string[] | string>
      | null
    const firstError = errorData
      ? Object.values(errorData).flat().at(0)
      : undefined

    throw new Error(firstError ?? "Inscription impossible pour le moment.")
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
) {
  const session = getStoredAuth()
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(session?.access ? { Authorization: `Bearer ${session.access}` } : {}),
      ...options.headers,
    },
  })

  if (!response.ok) {
    const errorData = (await response.json().catch(() => null)) as
      | Record<string, string[] | string>
      | null
    const firstError = errorData
      ? Object.values(errorData).flat().at(0)
      : undefined

    throw new Error(firstError ?? "Requete impossible pour le moment.")
  }

  if (response.status === 204) {
    return null as T
  }

  return (await response.json()) as T
}

export async function logout() {
  const session = getStoredAuth()
  clearAuth()

  if (!session?.refresh) {
    return
  }

  await fetch(`${API_BASE_URL}/auth/deconnexion/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${session.access}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      refresh: session.refresh,
    }),
  }).catch(() => undefined)
}
