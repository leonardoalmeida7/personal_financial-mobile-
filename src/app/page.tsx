import { DashboardView } from "@/components/dashboard/dashboard-view";
import { PageFrame } from "@/components/layout/page-frame";

export default function HomePage() {
  return (
    <PageFrame title="Dashboard" subtitle="Visao geral das suas financas pessoais">
      <DashboardView />
    </PageFrame>
  );
}
