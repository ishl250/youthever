import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ClipboardCheck, GraduationCap, Languages, Newspaper, CalendarCheck, Users, Download } from 'lucide-react';
import { ImpactStat } from '@/src/components/cards/ImpactStat';
import { ListPaginationBar } from '@/src/components/forms/FormPaginationControls';
import { Button } from '@/src/components/ui/button';
import { useAdminOverview } from '@/src/hooks/useFoundationData';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { computeTranslationCompleteness, getLocalizedText } from '@/src/utils/cmsHelpers';
import { formatLocalizedDate } from '@/src/utils/format';
import { paginateItems } from '@/src/utils/formPagination';
import type { Language } from '@/src/types/foundation';

export function AdminDashboardPage() {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;
  const { data, isLoading } = useAdminOverview();
  const [registrationPeriod, setRegistrationPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [auditPage, setAuditPage] = useState(1);

  useDocumentMeta({ title: t('dashboard:admin.nav.dashboard') });

  if (isLoading || !data) {
    return <p className="text-sm text-[#4B5A52]">{t('common:loading')}</p>;
  }

  const pendingApps = data.applications.filter((a) => a.status === 'pending').length;
  const registeredMembersCount = data.members.filter((member) => member.accountRegistered === true).length;
  const approvedPrograms = data.programs.filter((p) => p.approvedByBoard).length;
  const publishedNews = data.news.filter((n) => n.status === 'published').length;
  const now = new Date();
  const periodStart = new Date(now);
  if (registrationPeriod === 'daily') periodStart.setHours(0, 0, 0, 0);
  else if (registrationPeriod === 'weekly') {
    periodStart.setDate(now.getDate() - 6);
    periodStart.setHours(0, 0, 0, 0);
  } else {
    periodStart.setDate(1);
    periodStart.setHours(0, 0, 0, 0);
  }
  const periodMembers = data.members.filter((member) => {
    const registeredAt = new Date(member.registeredAt || member.createdAt);
    return member.accountRegistered === true &&
      !Number.isNaN(registeredAt.getTime()) &&
      registeredAt >= periodStart &&
      registeredAt <= now;
  });
  const registrationsByPeriod = (() => {
    const buckets: Array<{ key: string; label: string; count: number }> = [];
    if (registrationPeriod === 'daily') {
      for (let hour = 0; hour < 24; hour += 1) {
        buckets.push({ key: String(hour), label: `${String(hour).padStart(2, '0')}:00`, count: 0 });
      }
      periodMembers.forEach((member) => {
        const hour = String(new Date(member.registeredAt || member.createdAt).getHours());
        const bucket = buckets.find((item) => item.key === hour);
        if (bucket) bucket.count += 1;
      });
    } else {
      const count = registrationPeriod === 'weekly' ? 7 : new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      for (let offset = 0; offset < count; offset += 1) {
        const date = new Date(periodStart);
        date.setDate(periodStart.getDate() + offset);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        buckets.push({ key, label: `${date.getMonth() + 1}/${date.getDate()}`, count: 0 });
      }
      periodMembers.forEach((member) => {
        const createdAt = new Date(member.registeredAt || member.createdAt);
        const key = `${createdAt.getFullYear()}-${String(createdAt.getMonth() + 1).padStart(2, '0')}-${String(createdAt.getDate()).padStart(2, '0')}`;
        const bucket = buckets.find((item) => item.key === key);
        if (bucket) bucket.count += 1;
      });
    }
    return buckets;
  })();
  const pagedAuditLogs = paginateItems(data.auditLogs, auditPage, 10);

  const downloadMemberReport = () => {
    const headers = ['Full name', 'Email', 'Phone', 'District', 'Role', 'Status', 'Registered at'];
    const safeCell = (value: string) => {
      const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const rows = periodMembers.map((member) => [
      member.fullName,
      member.email,
      member.phone,
      member.district,
      member.role,
      member.status,
      member.registeredAt || member.createdAt,
    ]);
    const csv = [headers, ...rows].map((row) => row.map(safeCell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `yetf-member-registrations-${registrationPeriod}-${now.toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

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
          label={t('dashboard:admin.metrics.registeredMembers')}
          value={registeredMembersCount}
          icon={Users}
        />
        <ImpactStat
          label={t('dashboard:admin.metrics.periodRegistrations', { period: t(`dashboard:admin.reportPeriods.${registrationPeriod}`) })}
          value={periodMembers.length}
          icon={Users}
        />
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

      <section className="rounded-2xl border border-[#DDE7E0] bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#174B3A]">{t('dashboard:admin.registrationReport')}</h2>
            <p className="mt-1 text-sm text-[#4B5A52]">{t('dashboard:admin.registrationReportDescription')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={registrationPeriod}
              onChange={(event) => setRegistrationPeriod(event.target.value as typeof registrationPeriod)}
              className="h-10 rounded-md border border-[#DDE7E0] bg-white px-3 text-sm text-[#174B3A]"
              aria-label={t('dashboard:admin.registrationReportPeriod')}
            >
              {(['daily', 'weekly', 'monthly'] as const).map((period) => (
                <option key={period} value={period}>{t(`dashboard:admin.reportPeriods.${period}`)}</option>
              ))}
            </select>
            <Button type="button" onClick={downloadMemberReport}>
              <Download className="h-4 w-4" aria-hidden="true" />
              {t('dashboard:admin.downloadMemberReport')}
            </Button>
          </div>
        </div>
          <div
            role="img"
            aria-label={t('dashboard:admin.contentInventory')}
            className="h-64 w-full"
          >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={registrationsByPeriod}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE7" />
              <XAxis dataKey="label" tick={{ fill: '#4B5A52', fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fill: '#4B5A52', fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="count" name={t('dashboard:admin.registeredMembers')} stroke="#174B3A" strokeWidth={3} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6 rounded-lg border border-[#DDE7E0] bg-white p-6">
          <h2 className="font-display text-lg font-bold text-[#0B100D] mb-4">
            {t('dashboard:admin.contentInventory')}
          </h2>
        <div
          role="img"
          aria-label={t('dashboard:admin.registrationReport')}
          className="h-64 w-full"
        >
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
            <table aria-label={t('dashboard:admin.translationIndicator')} className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#DDE7E0] text-[#4B5A52]">
                  <th scope="col" className="py-2 pr-3 font-semibold">{t('dashboard:admin.record')}</th>
                  <th scope="col" className="py-2 px-3 font-semibold">{t('dashboard:admin.enRw')}</th>
                  <th scope="col" className="py-2 pl-3 font-semibold text-right tabular-nums">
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
          <table aria-label={t('dashboard:admin.auditLogTitle')} className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#DDE7E0] text-[#4B5A52]">
                <th scope="col" className="py-2 pr-4 font-semibold">{t('dashboard:admin.auditColumns.time')}</th>
                <th scope="col" className="py-2 px-4 font-semibold">{t('dashboard:admin.auditColumns.actor')}</th>
                <th scope="col" className="py-2 px-4 font-semibold">{t('dashboard:admin.auditColumns.action')}</th>
                <th scope="col" className="py-2 pl-4 font-semibold">{t('dashboard:admin.auditColumns.summary')}</th>
              </tr>
            </thead>
            <tbody>
              {pagedAuditLogs.items.map((log) => (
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
          <ListPaginationBar {...pagedAuditLogs} onPageChange={setAuditPage} />
        </div>
      </div>
    </div>
  );
}
