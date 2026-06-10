import { AddonsSection } from '@/components/AddonsSection';
import { PageContent } from '@/components/PageContent';

export default function PlanoAddons() {
  return (
    <div className="space-y-6">
      <PageContent
        title="Add-ons do Plano"
        description="Pacotes adicionais vinculados ao plano contratado."
      />
      <AddonsSection />
    </div>
  );
}
