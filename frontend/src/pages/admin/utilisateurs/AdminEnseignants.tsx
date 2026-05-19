import { GraduationCapIcon } from "lucide-react"

import { RoleUsersPage } from "@/pages/admin/utilisateurs/RoleUsersPage"

export default function AdminEnseignants() {
  return (
    <RoleUsersPage
      endpoint="/auth/enseignants/"
      singular="Enseignant"
      plural="enseignants"
      headerTitle="Gestion des enseignants"
      listTitle="Liste des enseignants"
      description="Ajoutez, modifiez, recherchez et supprimez les comptes enseignants du Groupe Scolaire Djitihad."
      tableTitle="Enseignants inscrits"
      Icon={GraduationCapIcon}
    />
  )
}
