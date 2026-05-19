import UserProfilePage from "@/pages/profile/UserProfilePage"

export default function AdminProfile() {
  return (
    <UserProfilePage
      title="Profil administrateur"
      subtitle="Mon profil administrateur"
      expectedRole="admin"
    />
  )
}
