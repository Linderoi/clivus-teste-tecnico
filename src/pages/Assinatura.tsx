import { AddonsSection } from '@/components/AddonsSection';
import { PageContent } from '@/components/PageContent';

export default function Assinatura() {
  return (
    <div className="space-y-6">
      <PageContent
        title="Assinatura"
        description="Plano atual, limites, uso de armazenamento e transações pendentes."
      />
      <AddonsSection />
    </div>
  );
}
