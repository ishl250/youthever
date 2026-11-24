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
import { computeTranslationCompleteness } from '@/src/utils/cmsHelpers';
import { formatLocalizedDate } from '@/src/utils/format';
import type { Language } from '@/src/types/foundation';

export function AdminDashboardPage() {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;
  const { data, isLoading } = useAdminOverview();

  useDocumentMeta({ title: t('dashboard:admin.nav.dashboard') });

  if (isLoading || !data) {
    return <p className="text-sm text-[#4D5B56]">{t('common:loading')}</p>;
  }

  const pendingApps = data.applications.filter((a) => a.status === 'pending').length;
  const approvedPrograms = data.programs.filter((p) => p.approvedByBoard).length;
  const publishedNews = data.news.filter((n) => n.status === 'published').length;

  const bilingualChecks = [
    ...data.pages.map((p) => ({
      type: 'Page',
      title: p.title.en,
      to: '/admin/pages',
      status: computeTranslationCompleteness([
        { key: 'title', value: p.title },
        { key: 'body', value: p.body },
      ]),
    })),
    ...data.programs.map((p) => ({
      type: 'Program',
      title: p.title.en,
      to: '/admin/programs',
      status: computeTranslationCompleteness([
        { key: 'title', value: p.title },
        { key: 'summary', value: p.summary },
        { key: 'description', value: p.description },
      ]),
    })),
    ...data.news.map((n) => ({
      type: 'News',
      title: n.title.en,
      to: '/admin/news',
      status: computeTranslationCompleteness([
        { key: 'title', value: n.title },
        { key: 'excerpt', value: n.excerpt },
        { key: 'body', value: n.body },
      ]),
    })),
    ...data.opportunities.map((o) => ({
      type: 'Opportunity',
      title: o.title.en,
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
        <h1 className="font-display text-2xl font-bold text-[#222C29]">
          {t('dashboard:admin.nav.dashboard')}
        </h1>
        <p className="text-xs text-[#4D5B56]">{t('dashboard:admin.humanReviewNote')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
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
          label="Meeting attendance"
          value={data.attendance?.length || 0}
          icon={CalendarCheck}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6 rounded-lg border border-[#D8E2DC] bg-white p-6">
          <h2 className="font-display text-lg font-bold text-[#222C29] mb-4">
            CMS Content Inventory
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE7" />
                <XAxis dataKey="label" tick={{ fill: '#4D5B56', fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#4D5B56', fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#174B3A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-6 rounded-lg border border-[#D8E2DC] bg-white p-6">
          <h2 className="font-display text-lg font-bold text-[#222C29] mb-4">
            {t('dashboard:admin.translationIndicator')}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#D8E2DC] text-[#4D5B56]">
                  <th className="py-2 pr-3 font-semibold">Record</th>
                  <th className="py-2 px-3 font-semibold">EN / RW</th>
                  <th className="py-2 pl-3 font-semibold text-right tabular-nums">%</th>
                </tr>
              </thead>
              <tbody>
                {bilingualChecks.slice(0, 8).map((row, idx) => (
                  <tr key={idx} className="border-b border-[#EEF2EE]">
                    <td className="py-2.5 pr-3">
                      <Link to={row.to} className="font-medium text-[#222C29] hover:text-[#174B3A]">
                        {row.type}: {row.title}
                      </Link>
                    </td>
                    <td className="py-2.5 px-3 text-xs text-[#4D5B56]">
                      {row.status.enComplete ? t('dashboard:admin.enReady') : 'EN Missing'} ·{' '}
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

      <div className="rounded-lg border border-[#D8E2DC] bg-white p-6">
        <h2 className="font-display text-lg font-bold text-[#222C29] mb-4">
          {t('dashboard:admin.auditLogTitle')}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#D8E2DC] text-[#4D5B56]">
                <th className="py-2 pr-4 font-semibold">Time</th>
                <th className="py-2 px-4 font-semibold">Actor</th>
                <th className="py-2 px-4 font-semibold">Action</th>
                <th className="py-2 pl-4 font-semibold">Summary</th>
              </tr>
            </thead>
            <tbody>
              {data.auditLogs.slice(0, 10).map((log) => (
                <tr key={log.id} className="border-b border-[#EEF2EE]">
                  <td className="py-2.5 pr-4 tabular-nums text-xs text-[#4D5B56]">
                    {formatLocalizedDate(log.timestamp.slice(0, 10), lang)}
                  </td>
                  <td className="py-2.5 px-4 text-xs text-[#222C29]">{log.actor}</td>
                  <td className="py-2.5 px-4 text-xs font-semibold text-[#174B3A]">{log.action}</td>
                  <td className="py-2.5 pl-4 text-xs text-[#4D5B56]">{log.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
