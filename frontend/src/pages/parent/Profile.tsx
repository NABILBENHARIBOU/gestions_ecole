import UserProfilePage from "@/pages/profile/UserProfilePage"

export default function ParentProfile() {
  return (
    <UserProfilePage
      title="Profil parent"
      subtitle="Mon profil parent"
      expectedRole="parent"
    />
  )
}
