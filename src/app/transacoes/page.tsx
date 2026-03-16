import { PageFrame } from "@/components/layout/page-frame";
import { TransactionsView } from "@/components/transactions/transactions-view";

export default function TransactionsPage() {
  return (
    <PageFrame title="Transacoes" subtitle="Crie, atualize e exclua entradas e saidas de capital">
      <TransactionsView />
    </PageFrame>
  );
}
