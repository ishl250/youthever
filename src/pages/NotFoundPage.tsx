import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Compass, Home, Mail } from 'lucide-react';
import { SystemStatePage } from '@/src/components/system/SystemStatePage';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';

export function NotFoundPage() {
  const { t } = useTranslation('common');
  const { pathname, search } = useLocation();

  useDocumentMeta({
    title: t('systemPages.notFound.title'),
    description: t('systemPages.notFound.description'),
  });

  return (
    <SystemStatePage
      variant="not-found"
      fullScreen
      kicker={t('systemPages.notFound.kicker')}
      title={t('systemPages.notFound.title')}
      description={t('systemPages.notFound.description')}
      tips={[t('systemPages.notFound.tip1'), t('systemPages.notFound.tip2')]}
      footnote={t('systemPages.notFound.footnote', { path: `${pathname}${search}` })}
      actions={[
        {
          label: t('systemPages.notFound.home'),
          href: '/',
          variant: 'accent',
          icon: Home,
        },
        {
          label: t('systemPages.notFound.opportunities'),
          href: '/opportunities',
          variant: 'outline',
          icon: Compass,
        },
        {
          label: t('systemPages.notFound.contact'),
          href: '/contact',
          variant: 'ghost',
          icon: Mail,
        },
      ]}
    />
  );
}
