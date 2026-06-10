import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';

type PageContentProps = {
  title: string;
  description: string;
  scopeLabel?: string;
  children?: ReactNode;
};

export function PageContent({ title, description, scopeLabel, children }: PageContentProps) {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
        {scopeLabel ? <Badge variant="secondary">{scopeLabel}</Badge> : null}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          {children ?? <p className="text-sm text-muted-foreground">{t('common.comingSoon')}</p>}
        </CardContent>
      </Card>
    </div>
  );
}
