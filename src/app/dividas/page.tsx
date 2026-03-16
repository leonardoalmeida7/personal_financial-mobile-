import { DebtsView } from "@/components/debts/debts-view";
import { PageFrame } from "@/components/layout/page-frame";

export default function DebtsPage() {
  return (
    <PageFrame title="Dividas" subtitle="Controle de dividas fixas e parceladas com vencimentos">
      <DebtsView />
    </PageFrame>
  );
}
