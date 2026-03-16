import { PageFrame } from "@/components/layout/page-frame";
import { ProfileView } from "@/components/profile/profile-view";

export default function ProfilePage() {
  return (
    <PageFrame title="Perfil" subtitle="Sessao de usuario para renda mensal e configuracoes">
      <ProfileView />
    </PageFrame>
  );
}
