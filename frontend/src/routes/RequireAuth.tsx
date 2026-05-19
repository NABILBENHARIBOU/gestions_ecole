import type { ReactNode } from "react"
import { Navigate } from "react-router-dom"

import { getDashboardPath, getStoredAuth, type UserRole } from "@/lib/auth"

type RequireAuthProps = {
  children: ReactNode
  roles?: UserRole[]
}

export function RequireAuth({ children, roles }: RequireAuthProps) {
  const session = getStoredAuth()

  if (!session) {
    return <Navigate to="/login" replace />
  }

  if (
    roles?.length &&
    session.user.role !== "admin" &&
    !roles.includes(session.user.role)
  ) {
    return <Navigate to={getDashboardPath(session.user.role)} replace />
  }

  return children
}
