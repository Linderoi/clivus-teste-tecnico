import { Package } from 'lucide-react';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';

const demoAddons = [
  { id: 'storage', nome: 'Armazenamento +5 GB', status: 'ativo' },
  { id: 'cnpj', nome: 'CNPJ extra', status: 'pendente' },
];

export function AddonsSection() {
  const { t } = useLanguage();

  if (demoAddons.length === 0) {
    return <EmptyState icon={Package} title={t('extras.title')} description={t('extras.empty')} />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('extras.title')}</CardTitle>
        <CardDescription>
          Add-ons, upsells e recursos extras vinculados ao plano comercial.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {demoAddons.map((addon) => (
          <div key={addon.id} className="flex items-center justify-between rounded-md border p-3">
            <span className="font-medium">{addon.nome}</span>
            <Badge variant={addon.status === 'ativo' ? 'default' : 'secondary'}>
              {addon.status}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
