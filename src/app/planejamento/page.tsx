import { PageFrame } from "@/components/layout/page-frame";
import { PlanningView } from "@/components/planning/planning-view";

export default function PlanningPage() {
  return (
    <PageFrame title="Planejamento" subtitle="Calculos de previsao e agenda de pagamentos futuros">
      <PlanningView />
    </PageFrame>
  );
}
