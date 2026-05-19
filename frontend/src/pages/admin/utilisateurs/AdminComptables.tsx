import { WalletCardsIcon } from "lucide-react"

import { RoleUsersPage } from "@/pages/admin/utilisateurs/RoleUsersPage"

export default function AdminComptables() {
  return (
    <RoleUsersPage
      endpoint="/auth/comptables/"
      singular="Comptable"
      plural="comptables"
      headerTitle="Gestion des comptables"
      listTitle="Liste des comptables"
      description="Ajoutez, modifiez, recherchez et supprimez les comptes comptables du Groupe Scolaire Djitihad."
      tableTitle="Comptables inscrits"
      Icon={WalletCardsIcon}
    />
  )
}
