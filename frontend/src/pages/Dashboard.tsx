import { Navigate } from "react-router-dom"

import { getDashboardPath, getStoredAuth } from "@/lib/auth"

export default function Dashboard() {
  const session = getStoredAuth()

  if (!session) {
    return <Navigate to="/login" replace />
  }

  return <Navigate to={getDashboardPath(session.user.role)} replace />
}
