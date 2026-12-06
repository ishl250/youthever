import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ClipboardCheck, GraduationCap, Languages, Newspaper, CalendarCheck } from 'lucide-react';
import { ImpactStat } from '@/src/components/cards/ImpactStat';
import { useAdminOverview } from '@/src/hooks/useFoundationData';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { computeTranslationCompleteness, getLocalizedText } from '@/src/utils/cmsHelpers';
import { formatLocalizedDate } from '@/src/utils/format';
import type { Language } from '@/src/types/foundation';

export function AdminDashboardPage() {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;
  const { data, isLoading } = useAdminOverview();

  useDocumentMeta({ title: t('dashboard:admin.nav.dashboard') });

  if (isLoading || !data) {
    return <p className="text-sm text-[#4B5A52]">{t('common:loading')}</p>;
  }

  const pendingApps = data.applications.filter((a) => a.status === 'pending').length;
  const approvedPrograms = data.programs.filter((p) => p.approvedByBoard).length;
  const publishedNews = data.news.filter((n) => n.status === 'published').length;

  const bilingualChecks = [
    ...data.pages.map((p) => ({
      type: t('dashboard:admin.recordTypes.page'),
      title: getLocalizedText(p.title, lang),
      to: '/admin/pages',
      status: computeTranslationCompleteness([
        { key: 'title', value: p.title },
        { key: 'body', value: p.body },
      ]),
    })),
    ...data.programs.map((p) => ({
      type: t('dashboard:admin.recordTypes.program'),
      title: getLocalizedText(p.title, lang),
      to: '/admin/programs',
      status: computeTranslationCompleteness([
        { key: 'title', value: p.title },
        { key: 'summary', value: p.summary },
        { key: 'description', value: p.description },
      ]),
    })),
    ...data.news.map((n) => ({
      type: t('dashboard:admin.recordTypes.news'),
      title: getLocalizedText(n.title, lang),
      to: '/admin/news',
      status: computeTranslationCompleteness([
        { key: 'title', value: n.title },
        { key: 'excerpt', value: n.excerpt },
        { key: 'body', value: n.body },
      ]),
    })),
    ...data.opportunities.map((o) => ({
      type: t('dashboard:admin.recordTypes.opportunity'),
      title: getLocalizedText(o.title, lang),
      to: '/admin/opportunities',
      status: computeTranslationCompleteness([
        { key: 'title', value: o.title },
        { key: 'summary', value: o.summary },
      ]),
    })),
  ];

  const avgBilingual =
    bilingualChecks.length > 0
      ? Math.round(
          bilingualChecks.reduce((acc, item) => acc + item.status.percentComplete, 0) /
            bilingualChecks.length
        )
      : 100;

  const chartData = [
    { label: t('dashboard:admin.nav.pages'), count: data.pages.length },
    { label: t('dashboard:admin.nav.programs'), count: data.programs.length },
    { label: t('dashboard:admin.nav.projects'), count: data.projects.length },
    { label: t('dashboard:admin.nav.news'), count: data.news.length },
    { label: t('dashboard:admin.nav.opportunities'), count: data.opportunities.length },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-[#0B100D]">
          {t('dashboard:admin.nav.dashboard')}
        </h1>
        <p className="text-xs text-[#4B5A52]">{t('dashboard:admin.humanReviewNote')}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
        <ImpactStat
          label={t('dashboard:admin.metrics.pendingApplications')}
          value={pendingApps}
          icon={ClipboardCheck}
        />
        <ImpactStat
          label={t('dashboard:admin.metrics.approvedPrograms')}
          value={approvedPrograms}
          icon={GraduationCap}
        />
        <ImpactStat
          label={t('dashboard:admin.metrics.publishedNews')}
          value={publishedNews}
          icon={Newspaper}
        />
        <ImpactStat
          label={t('dashboard:admin.metrics.bilingualScore')}
          value={`${avgBilingual}%`}
          icon={Languages}
        />
        <ImpactStat
          label={t('dashboard:admin.metrics.attendance')}
          value={data.attendance?.length || 0}
          icon={CalendarCheck}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6 rounded-lg border border-[#DDE7E0] bg-white p-6">
          <h2 className="font-display text-lg font-bold text-[#0B100D] mb-4">
            {t('dashboard:admin.contentInventory')}
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE7" />
                <XAxis dataKey="label" tick={{ fill: '#4B5A52', fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#4B5A52', fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#174B3A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-6 rounded-lg border border-[#DDE7E0] bg-white p-6">
          <h2 className="font-display text-lg font-bold text-[#0B100D] mb-4">
            {t('dashboard:admin.translationIndicator')}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#DDE7E0] text-[#4B5A52]">
                  <th className="py-2 pr-3 font-semibold">{t('dashboard:admin.record')}</th>
                  <th className="py-2 px-3 font-semibold">{t('dashboard:admin.enRw')}</th>
                  <th className="py-2 pl-3 font-semibold text-right tabular-nums">
                    {t('dashboard:admin.percentage')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {bilingualChecks.slice(0, 8).map((row, idx) => (
                  <tr key={idx} className="border-b border-[#EFF4F0]">
                    <td className="py-2.5 pr-3">
                      <Link to={row.to} className="font-medium text-[#0B100D] hover:text-[#174B3A]">
                        {row.type}: {row.title}
                      </Link>
                    </td>
                    <td className="py-2.5 px-3 text-xs text-[#4B5A52]">
                      {row.status.enComplete
                        ? t('dashboard:admin.enReady')
                        : t('dashboard:admin.enMissing')}{' '}
                      ·{' '}
                      {row.status.rwComplete ? t('dashboard:admin.rwReady') : t('dashboard:admin.rwMissing')}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-semibold tabular-nums text-[#174B3A]">
                      {row.status.percentComplete}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-[#DDE7E0] bg-white p-6">
        <h2 className="font-display text-lg font-bold text-[#0B100D] mb-4">
          {t('dashboard:admin.auditLogTitle')}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#DDE7E0] text-[#4B5A52]">
                <th className="py-2 pr-4 font-semibold">{t('dashboard:admin.auditColumns.time')}</th>
                <th className="py-2 px-4 font-semibold">{t('dashboard:admin.auditColumns.actor')}</th>
                <th className="py-2 px-4 font-semibold">{t('dashboard:admin.auditColumns.action')}</th>
                <th className="py-2 pl-4 font-semibold">{t('dashboard:admin.auditColumns.summary')}</th>
              </tr>
            </thead>
            <tbody>
              {data.auditLogs.slice(0, 10).map((log) => (
                <tr key={log.id} className="border-b border-[#EFF4F0]">
                  <td className="py-2.5 pr-4 tabular-nums text-xs text-[#4B5A52]">
                    {formatLocalizedDate(log.timestamp.slice(0, 10), lang)}
                  </td>
                  <td className="py-2.5 px-4 text-xs text-[#0B100D]">{log.actor}</td>
                  <td className="py-2.5 px-4 text-xs font-semibold text-[#174B3A]">{log.action}</td>
                  <td className="py-2.5 pl-4 text-xs text-[#4B5A52]">{log.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
