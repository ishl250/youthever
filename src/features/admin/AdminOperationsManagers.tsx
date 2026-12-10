import { useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ExternalLink, FileText, Mail, Pencil, Phone, Trash2 } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Switch } from '@/src/components/ui/switch';
import { Checkbox } from '@/src/components/ui/checkbox';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import { CloudinaryImageInput } from '@/src/components/admin/CloudinaryImageInput';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/src/components/ui/select';
import { ListPaginationBar } from '@/src/components/forms/FormPaginationControls';
import { useAuth } from '@/src/app/authContext';
import { useAdminOverview } from '@/src/hooks/useFoundationData';
import { adminApi } from '@/src/services/api';
import { paginateItems } from '@/src/utils/formPagination';
import type { AdminPermission, AdminRole, MediaAsset, Partner, TeamUnit } from '@/src/types/foundation';
import { ADMIN_PERMISSIONS, ALL_ADMIN_PERMISSIONS } from '@/src/lib/adminPermissions';

export function AdminMembersManager() {
  const { t } = useTranslation(['dashboard', 'forms', 'common']);
  const { adminToken } = useAuth();
  const { data, refetch } = useAdminOverview();
  const [appsPage, setAppsPage] = useState(1);
  const [membersPage, setMembersPage] = useState(1);
  const [memberSearch, setMemberSearch] = useState('');
  const [memberDrafts, setMemberDrafts] = useState<Record<string, {
    fullName: string;
    email: string;
    phone: string;
    district: string;
    role: 'member' | 'mentor';
  }>>({});

  const reviewApp = async (id: string, status: 'approved' | 'needs_info' | 'declined') => {
    if (!adminToken) return;
    try {
      await adminApi.reviewApplication(adminToken, id, { status });
      toast.success(`Application marked ${status}`);
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    }
  };

  const approveMember = async (id: string, status: 'approved' | 'suspended') => {
    if (!adminToken) return;
    try {
      await adminApi.updateMemberAdmin(adminToken, id, { status });
      toast.success(`Member status updated to ${status}`);
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    }
  };

  const pagedApps = paginateItems(data?.applications || [], appsPage, 10);
  const filteredMembers = (data?.members || []).filter((member) =>
    [member.fullName, member.email, member.phone, member.district]
      .join(' ')
      .toLowerCase()
      .includes(memberSearch.trim().toLowerCase())
  );
  const pagedMembers = paginateItems(filteredMembers, membersPage, 10);

  const saveMember = async (id: string) => {
    if (!adminToken || !memberDrafts[id]) return;
    try {
      await adminApi.updateMemberAdmin(adminToken, id, memberDrafts[id]);
      toast.success(t('dashboard:admin.memberUpdated'));
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    }
  };

  const deleteMember = async (id: string) => {
    const member = data?.members.find((item) => item.id === id);
    if (!adminToken || !member || !window.confirm(t('dashboard:admin.confirmDeleteMember', { name: member.fullName }))) return;
    try {
      await adminApi.deleteMemberAdmin(adminToken, id);
      toast.success(t('dashboard:admin.memberDeleted'));
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    }
  };

  const createMember = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!adminToken) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    const role = String(formData.get('role') || 'member');
    if (role !== 'member' && role !== 'mentor') {
      toast.error(t('common:errorLoading'));
      return;
    }
    try {
      await adminApi.createMemberAdmin(adminToken, {
        fullName: String(formData.get('fullName') || ''),
        email: String(formData.get('email') || ''),
        password: String(formData.get('password') || ''),
        role,
        phone: String(formData.get('phone') || ''),
        district: String(formData.get('district') || ''),
      });
      form.reset();
      toast.success(t('dashboard:admin.memberCreated'));
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-bold text-[#0B100D]">
        {t('dashboard:admin.nav.members')}
      </h1>

      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold text-[#174B3A]">
          Membership Applications ({data?.applications.length || 0})
        </h2>
        <div className="rounded-[24px] border border-[#DDE7E0] bg-white p-5 shadow-[0_24px_70px_-58px_rgba(23,75,58,0.65)] space-y-4">
          {pagedApps.totalItems === 0 ? (
            <p className="text-sm text-[#4B5A52]">{t('common:noResults')}</p>
          ) : (
            <div className="divide-y divide-[#EFF4F0]">
              {pagedApps.items.map((app) => (
                <div
                  key={app.id}
                  className="py-5 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-start justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    {(() => {
                      const linkedMember = app.linkedMemberId
                        ? data?.members.find((member) => member.id === app.linkedMemberId)
                        : undefined;
                      return (
                        <>
                    <div className="font-display font-bold text-[#0B100D]">
                      {app.fullName} ·{' '}
                      <span className="text-[#174B3A]">
                        {t(`forms:options.tracks.${app.track}`)}
                      </span>
                      <span className={`ml-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        app.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : app.status === 'declined'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-900'
                      }`}>
                        {t(`dashboard:admin.applicationStatuses.${app.status}`)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4B5A52]">
                      <a className="inline-flex items-center gap-1.5 text-[#174B3A] underline-offset-2 hover:underline" href={`mailto:${app.email}`}>
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        {app.email}
                      </a>
                      <a className="inline-flex items-center gap-1.5 text-[#174B3A] underline-offset-2 hover:underline" href={`tel:${app.phone}`}>
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        {app.phone}
                      </a>
                      <span>{app.district}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <a className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[#DDE7E0] bg-[#F6F8F5] px-3 text-xs font-bold text-[#174B3A] transition-colors hover:border-[#3DDC84] hover:bg-[#E8F6ED]" href={`mailto:${app.email}`}>
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        {t('dashboard:admin.contactApplicantEmail')}
                      </a>
                      <a className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[#DDE7E0] bg-[#F6F8F5] px-3 text-xs font-bold text-[#174B3A] transition-colors hover:border-[#3DDC84] hover:bg-[#E8F6ED]" href={`tel:${app.phone}`}>
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        {t('dashboard:admin.contactApplicantPhone')}
                      </a>
                    </div>
                    {(app.ageGroup || app.educationLevel) && (
                      <div className="text-xs text-[#4B5A52]">
                        {[app.ageGroup, app.educationLevel].filter(Boolean).join(' · ')}
                      </div>
                    )}
                    {(app.schoolUniversity || app.fieldOfStudy || app.graduationYear) && (
                      <div className="text-xs text-[#174B3A] font-medium">
                        {[app.schoolUniversity, app.fieldOfStudy, app.graduationYear].filter(Boolean).join(' · ')}
                      </div>
                    )}
                    {app.organization && (
                      <p className="text-xs text-[#0B100D]">
                        <strong>{t('forms:labels.organization')}:</strong> {app.organization}
                      </p>
                    )}
                    {app.representativeRole && (
                      <p className="text-xs text-[#0B100D]">
                        <strong>{t('forms:labels.representativeRole')}:</strong> {app.representativeRole}
                      </p>
                    )}
                    {app.partnershipInterest && (
                      <p className="text-xs text-[#0B100D]">
                        <strong>{t('forms:labels.partnershipInterest')}:</strong> {app.partnershipInterest}
                      </p>
                    )}
                    {app.mentorExpertise && (
                      <p className="text-xs text-[#0B100D]">
                        <strong>{t('forms:labels.mentorExpertise')}:</strong> {app.mentorExpertise}
                      </p>
                    )}
                    {app.mentorExperience && (
                      <p className="text-xs text-[#0B100D]">
                        <strong>{t('forms:labels.mentorExperience')}:</strong> {app.mentorExperience}
                      </p>
                    )}
                    {app.mentorAvailability && (
                      <p className="text-xs text-[#0B100D]">
                        <strong>{t('forms:labels.mentorAvailability')}:</strong> {app.mentorAvailability}
                      </p>
                    )}
                    {app.volunteerInterest && (
                      <p className="text-xs text-[#0B100D]">
                        <strong>{t('forms:labels.volunteerInterest')}:</strong> {app.volunteerInterest}
                      </p>
                    )}
                    {app.volunteerAvailability && (
                      <p className="text-xs text-[#0B100D]">
                        <strong>{t('forms:labels.volunteerAvailability')}:</strong> {app.volunteerAvailability}
                      </p>
                    )}
                    {app.careerGoal && (
                      <p className="text-xs text-[#0B100D]">
                        <strong>{t('forms:labels.careerGoal')}:</strong> {app.careerGoal}
                      </p>
                    )}
                    {app.achievementsSummary && (
                      <p className="text-xs text-[#0B100D]">
                        <strong>{t('forms:labels.achievementsSummary')}:</strong> {app.achievementsSummary}
                      </p>
                    )}
                    {app.intellectualPropertyNote && (
                      <p className="text-xs text-[#0B100D]">
                        <strong>{t('forms:labels.intellectualPropertyNote')}:</strong> {app.intellectualPropertyNote}
                      </p>
                    )}
                    <p className="text-xs text-[#4B5A52] pt-0.5">{app.motivation}</p>
                    <details className="group rounded-xl border border-[#DDE7E0] bg-[#F8FAF8] p-3">
                      <summary className="cursor-pointer text-sm font-semibold text-[#174B3A]">
                        {t('dashboard:admin.applicationDetails')}
                      </summary>
                      <div className="mt-3 grid gap-2 text-xs text-[#34443B] sm:grid-cols-2">
                        <p><strong>{t('forms:labels.memberCategory')}:</strong> {t(`forms:options.memberCategories.${app.memberCategory}`)}</p>
                        <p><strong>{t('forms:labels.ageGroup')}:</strong> {app.ageGroup || '—'}</p>
                        <p><strong>{t('forms:labels.educationLevel')}:</strong> {app.educationLevel || '—'}</p>
                        <p><strong>{t('forms:labels.schoolUniversity')}:</strong> {app.schoolUniversity || '—'}</p>
                        <p><strong>{t('forms:labels.fieldOfStudy')}:</strong> {app.fieldOfStudy || '—'}</p>
                        <p><strong>{t('forms:labels.graduationYear')}:</strong> {app.graduationYear || '—'}</p>
                        <p><strong>{t('forms:labels.primaryPillar')}:</strong> {app.primaryPillar ? t(`forms:options.pillars.${app.primaryPillar}`) : '—'}</p>
                        <p><strong>{t('forms:labels.skills')}:</strong> {app.skills || '—'}</p>
                        <p><strong>{t('forms:labels.careerGoal')}:</strong> {app.careerGoal || '—'}</p>
                        <p><strong>{t('forms:labels.achievementsSummary')}:</strong> {app.achievementsSummary || '—'}</p>
                        <p><strong>{t('forms:labels.supportNeeds')}:</strong> {app.supportNeeds.map((need) => t(`forms:options.supportNeeds.${need}`)).join(', ') || '—'}</p>
                        <p><strong>{t('forms:labels.organization')}:</strong> {app.organization || '—'}</p>
                        <p><strong>{t('forms:labels.representativeRole')}:</strong> {app.representativeRole || '—'}</p>
                        <p><strong>{t('forms:labels.partnershipInterest')}:</strong> {app.partnershipInterest || '—'}</p>
                        <p><strong>{t('forms:labels.mentorExpertise')}:</strong> {app.mentorExpertise || '—'}</p>
                        <p><strong>{t('forms:labels.mentorExperience')}:</strong> {app.mentorExperience || '—'}</p>
                        <p><strong>{t('forms:labels.mentorAvailability')}:</strong> {app.mentorAvailability || '—'}</p>
                        <p><strong>{t('forms:labels.volunteerInterest')}:</strong> {app.volunteerInterest || '—'}</p>
                        <p><strong>{t('forms:labels.volunteerAvailability')}:</strong> {app.volunteerAvailability || '—'}</p>
                        <p><strong>{t('forms:labels.intellectualPropertyNote')}:</strong> {app.intellectualPropertyNote || '—'}</p>
                        <p><strong>{t('forms:labels.consent')}:</strong> {app.consentAccepted ? t('dashboard:admin.consentAccepted') : t('dashboard:admin.consentNotAccepted')}</p>
                        <p><strong>{t('dashboard:admin.submittedAt')}:</strong> {new Date(app.submittedAt).toLocaleString()}</p>
                        {app.reviewedAt && <p><strong>{t('dashboard:admin.reviewedAt')}:</strong> {new Date(app.reviewedAt).toLocaleString()} {app.reviewedBy ? `· ${app.reviewedBy}` : ''}</p>}
                        {app.reviewNotes && <p className="sm:col-span-2"><strong>{t('dashboard:admin.reviewNotes')}:</strong> {app.reviewNotes}</p>}
                      </div>
                      {linkedMember?.documents.length ? (
                        <div className="mt-4 border-t border-[#DDE7E0] pt-3">
                          <h3 className="text-xs font-bold text-[#174B3A]">
                            {t('dashboard:admin.applicantDocuments')} ({linkedMember.documents.length})
                          </h3>
                          <ul className="mt-2 space-y-2">
                            {linkedMember.documents.map((document) => (
                              <li key={document.id}>
                                <a
                                  href={document.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#174B3A] underline-offset-2 hover:underline"
                                >
                                  <FileText className="h-4 w-4" aria-hidden="true" />
                                  {document.title} · {document.type} · {new Date(document.uploadedAt).toLocaleDateString()}
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <p className="mt-3 text-xs text-[#4B5A52]">{t('dashboard:admin.noApplicantDocuments')}</p>
                      )}
                    </details>
                        </>
                      );
                    })()}
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {app.status === 'pending' || app.status === 'needs_info' ? (
                      <>
                        <Button size="sm" onClick={() => reviewApp(app.id, 'approved')}>
                          {t('dashboard:admin.approve')}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => reviewApp(app.id, 'needs_info')}>
                          {t('dashboard:admin.requestInfo')}
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => reviewApp(app.id, 'declined')}>
                          {t('dashboard:admin.decline')}
                        </Button>
                      </>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
          <ListPaginationBar {...pagedApps} onPageChange={setAppsPage} />
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold text-[#174B3A]">
          Registered Member Accounts ({data?.members.length || 0})
        </h2>
        <details className="rounded-2xl border border-[#DDE7E0] bg-white p-5 shadow-sm">
          <summary className="cursor-pointer font-semibold text-[#174B3A]">
            {t('dashboard:admin.addMember')}
          </summary>
          <form onSubmit={createMember} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Input aria-label={t('dashboard:admin.fullName')} name="fullName" placeholder={t('dashboard:admin.fullName')} required minLength={2} />
            <Input aria-label={t('dashboard:admin.email')} name="email" type="email" placeholder={t('dashboard:admin.email')} required />
            <Input aria-label={t('dashboard:admin.phone')} name="phone" placeholder={t('dashboard:admin.phone')} required minLength={8} />
            <Input aria-label={t('dashboard:admin.district')} name="district" placeholder={t('dashboard:admin.district')} required minLength={2} />
            <Input aria-label={t('dashboard:admin.temporaryPassword')} name="password" type="password" placeholder={t('dashboard:admin.temporaryPassword')} required minLength={8} autoComplete="new-password" />
            <select aria-label={t('dashboard:admin.role')} name="role" className="h-10 rounded-md border border-[#DDE7E0] bg-white px-3 text-sm text-[#174B3A]" defaultValue="member">
              <option value="member">{t('dashboard:member.title')}</option>
              <option value="mentor">{t('dashboard:member.mentorTitle')}</option>
            </select>
            <Button type="submit" className="sm:col-span-2 lg:col-span-3">{t('dashboard:admin.createMember')}</Button>
          </form>
        </details>
        <div className="rounded-lg border border-[#DDE7E0] bg-white p-5 space-y-4">
          <Input
            value={memberSearch}
            onChange={(event) => {
              setMemberSearch(event.target.value);
              setMembersPage(1);
            }}
            placeholder={t('dashboard:admin.searchMembers')}
            aria-label={t('dashboard:admin.searchMembers')}
          />
          {pagedMembers.totalItems === 0 ? (
            <p className="text-sm text-[#4B5A52]">{t('common:noResults')}</p>
          ) : (
            <div className="divide-y divide-[#EFF4F0]">
              {pagedMembers.items.map((m) => (
                <div key={m.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
                  <div>
                    <div className="font-display font-bold text-[#0B100D]">{m.fullName}</div>
                    <div className="text-xs text-[#4B5A52]">
                      {m.email} · {m.phone} · {m.district} · {t(`dashboard:member.statuses.${m.status}`)} · {t(`dashboard:member.${m.role === 'mentor' ? 'mentorTitle' : 'title'}`)} · {m.onboardingComplete ? t('dashboard:admin.onboardingComplete') : t('dashboard:admin.onboardingPending')} · {t('dashboard:admin.publicProfile')}:{' '}
                      {m.visibility.profilePublic ? 'Opted In' : 'Private'}
                    </div>
                    {m.schoolUniversity && (
                      <div className="text-xs text-[#174B3A] mt-0.5">
                        {m.schoolUniversity} Â· {m.fieldOfStudy} ({m.graduationYear})
                      </div>
                    )}
                    {m.documents.length > 0 && (
                      <details className="mt-2">
                        <summary className="cursor-pointer text-xs font-semibold text-[#174B3A]">
                          {t('dashboard:admin.applicantDocuments')} ({m.documents.length})
                        </summary>
                        <ul className="mt-2 space-y-1">
                          {m.documents.map((document) => (
                            <li key={document.id}>
                              <a
                                href={document.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs text-[#174B3A] hover:underline"
                              >
                                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                                {document.title}
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </a>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </div>
                  <details className="rounded-xl border border-[#DDE7E0] bg-[#F8FAF8] p-3">
                    <summary className="cursor-pointer text-sm font-semibold text-[#174B3A]">
                      {t('dashboard:admin.editMember')}
                    </summary>
                    {(() => {
                      const draft = memberDrafts[m.id] || {
                        fullName: m.fullName,
                        email: m.email,
                        phone: m.phone,
                        district: m.district,
                        role: m.role,
                      };
                      const updateDraft = (field: keyof typeof draft, value: string) =>
                        setMemberDrafts((current) => ({
                          ...current,
                          [m.id]: {
                            ...(current[m.id] || draft),
                            [field]: value,
                          },
                        }));
                      return (
                        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          <Input aria-label={t('dashboard:admin.fullName')} value={draft.fullName} onChange={(event) => updateDraft('fullName', event.target.value)} />
                          <Input aria-label={t('dashboard:admin.email')} type="email" value={draft.email} onChange={(event) => updateDraft('email', event.target.value)} />
                          <Input aria-label={t('dashboard:admin.phone')} value={draft.phone} onChange={(event) => updateDraft('phone', event.target.value)} />
                          <Input aria-label={t('dashboard:admin.district')} value={draft.district} onChange={(event) => updateDraft('district', event.target.value)} />
                          <select aria-label={t('dashboard:admin.memberRole')} value={draft.role} onChange={(event) => updateDraft('role', event.target.value)} className="h-10 rounded-md border border-[#DDE7E0] bg-white px-3 text-sm text-[#174B3A]">
                            <option value="member">{t('dashboard:member.title')}</option>
                            <option value="mentor">{t('dashboard:member.mentorTitle')}</option>
                          </select>
                          <Button type="button" onClick={() => saveMember(m.id)}>{t('common:save')}</Button>
                        </div>
                      );
                    })()}
                  </details>
                  <div className="flex flex-wrap gap-2">
                    {m.status !== 'approved' && (
                      <Button size="sm" onClick={() => approveMember(m.id, 'approved')}>
                      {t('dashboard:admin.approve')}
                      </Button>
                    )}
                    {m.status !== 'suspended' && (
                      <Button size="sm" variant="outline" onClick={() => approveMember(m.id, 'suspended')}>
                        {t('dashboard:member.statuses.suspended')}
                      </Button>
                    )}
                    <Button size="sm" variant="destructive" onClick={() => deleteMember(m.id)}>
                      {t('dashboard:admin.deleteMember')}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <ListPaginationBar {...pagedMembers} onPageChange={setMembersPage} />
        </div>
      </div>
    </div>
  );
}

export function AdminMentorshipInquiriesManager() {
  const { t } = useTranslation(['dashboard', 'common']);
  const { adminToken } = useAuth();
  const { data, refetch } = useAdminOverview();
  const [mentorsPage, setMentorsPage] = useState(1);
  const [inquiriesPage, setInquiriesPage] = useState(1);

  const mentorApps = (data?.applications || []).filter((a) => a.track === 'mentor');
  const inquiries = data?.inquiries || [];
  const pagedMentors = paginateItems(mentorApps, mentorsPage, 5);
  const pagedInquiries = paginateItems(inquiries, inquiriesPage, 5);

  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-bold text-[#0B100D]">
        {t('dashboard:admin.nav.mentorship')}
      </h1>

      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#174B3A]">
          Mentor Candidates ({mentorApps.length})
        </h2>
        <div className="rounded-lg border border-[#DDE7E0] bg-white p-5 space-y-4">
          {pagedMentors.totalItems === 0 ? (
            <p className="text-sm text-[#4B5A52]">{t('common:noResults')}</p>
          ) : (
            <div className="divide-y divide-[#EFF4F0]">
              {pagedMentors.items.map((m) => (
                <div key={m.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="font-bold text-[#0B100D]">{m.fullName}</div>
                  <div className="text-xs text-[#4B5A52]">
                    {m.email} Â· {m.skills} Â· {m.status}
                  </div>
                </div>
              ))}
            </div>
          )}
          <ListPaginationBar {...pagedMentors} onPageChange={setMentorsPage} />
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#174B3A]">
          Contact & Partnership Inquiries ({inquiries.length})
        </h2>
        <div className="rounded-lg border border-[#DDE7E0] bg-white p-5 space-y-4">
          {pagedInquiries.totalItems === 0 ? (
            <p className="text-sm text-[#4B5A52]">{t('common:noResults')}</p>
          ) : (
            <div className="divide-y divide-[#EFF4F0]">
              {pagedInquiries.items.map((inq) => (
                <div
                  key={inq.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-bold text-[#0B100D]">
                      {inq.subject} ({inq.inquiryType})
                    </div>
                    <div className="text-xs text-[#4B5A52]">
                      {inq.fullName} Â· {inq.email}
                      {inq.phone ? ` Â· ${inq.phone}` : ''}
                      {inq.organization ? ` Â· ${inq.organization}` : ''} Â· Status:{' '}
                      <strong>{inq.status}</strong>
                    </div>
                    <p className="text-xs text-[#0B100D] mt-1">{inq.message}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      if (!adminToken) return;
                      try {
                        await adminApi.updateInquiry(adminToken, inq.id, 'responded');
                        toast.success('Inquiry marked responded');
                        await refetch();
                      } catch (err) {
                        toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
                      }
                    }}
                  >
                    Mark Responded
                  </Button>
                </div>
              ))}
            </div>
          )}
          <ListPaginationBar {...pagedInquiries} onPageChange={setInquiriesPage} />
        </div>
      </div>
    </div>
  );
}

type TeamUnitDraft = Pick<TeamUnit, 'key' | 'role' | 'title' | 'description' | 'focus' | 'targetRoute' | 'sortOrder' | 'active'>;

const EMPTY_TEAM_UNIT: TeamUnitDraft = {
  key: '',
  role: { en: '', rw: '' },
  title: { en: '', rw: '' },
  description: { en: '', rw: '' },
  focus: { en: '', rw: '' },
  targetRoute: '/contact',
  sortOrder: 0,
  active: true,
};

export function AdminTeamManager() {
  const { t } = useTranslation(['dashboard', 'common']);
  const { adminToken } = useAuth();
  const { data, refetch } = useAdminOverview();
  const [draft, setDraft] = useState<TeamUnitDraft>(EMPTY_TEAM_UNIT);
  const [editingId, setEditingId] = useState<string | null>(null);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!adminToken) return;
    try {
      if (editingId) {
        await adminApi.updateTeamUnit(adminToken, editingId, draft);
      } else {
        await adminApi.createTeamUnit(adminToken, draft);
      }
      setDraft(EMPTY_TEAM_UNIT);
      setEditingId(null);
      toast.success(t('dashboard:admin.teamSaved'));
      await refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('common:errorLoading'));
    }
  };

  const remove = async (unit: TeamUnit) => {
    if (!adminToken || !window.confirm(t('dashboard:admin.confirmDeleteTeamUnit', { name: unit.title.en }))) return;
    try {
      await adminApi.deleteTeamUnit(adminToken, unit.id);
      toast.success(t('dashboard:admin.teamDeleted'));
      await refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('common:errorLoading'));
    }
  };

  const localizedField = (
    field: 'role' | 'title' | 'description' | 'focus',
    language: 'en' | 'rw',
    label: string,
    multiline = false
  ) => {
    const value = draft[field][language];
    const update = (nextValue: string) =>
      setDraft((current) => ({
        ...current,
        [field]: { ...current[field], [language]: nextValue },
      }));
    return multiline ? (
      <label className="grid gap-1 text-xs font-semibold text-[#4B5A52]">
        {label}
        <textarea required value={value} onChange={(event) => update(event.target.value)} rows={3} className="rounded-lg border border-[#DDE7E0] bg-white p-3 text-sm text-[#0B100D]" />
      </label>
    ) : (
      <label className="grid gap-1 text-xs font-semibold text-[#4B5A52]">
        {label}
        <Input required value={value} onChange={(event) => update(event.target.value)} />
      </label>
    );
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#0B100D]">{t('dashboard:admin.nav.team')}</h1>
      <form onSubmit={save} className="space-y-4 rounded-2xl border border-[#DDE7E0] bg-white p-5 shadow-sm">
        <h2 className="font-display text-lg font-bold text-[#174B3A]">
          {editingId ? t('dashboard:admin.editTeamUnit') : t('dashboard:admin.addTeamUnit')}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="grid gap-1 text-xs font-semibold text-[#4B5A52]">
            {t('dashboard:admin.teamKey')}
            <Input required pattern="[a-z0-9-]+" value={draft.key} onChange={(event) => setDraft((current) => ({ ...current, key: event.target.value }))} />
          </label>
          <label className="grid gap-1 text-xs font-semibold text-[#4B5A52]">
            {t('dashboard:admin.targetRoute')}
            <Input required value={draft.targetRoute} onChange={(event) => setDraft((current) => ({ ...current, targetRoute: event.target.value }))} />
          </label>
          <label className="grid gap-1 text-xs font-semibold text-[#4B5A52]">
            {t('dashboard:admin.sortOrder')}
            <Input type="number" min={0} max={1000} value={draft.sortOrder} onChange={(event) => setDraft((current) => ({ ...current, sortOrder: Number(event.target.value) }))} />
          </label>
          {localizedField('role', 'en', `${t('dashboard:admin.teamRole')} (EN)`)}
          {localizedField('role', 'rw', `${t('dashboard:admin.teamRole')} (RW)`)}
          {localizedField('title', 'en', `${t('dashboard:admin.teamTitle')} (EN)`)}
          {localizedField('title', 'rw', `${t('dashboard:admin.teamTitle')} (RW)`)}
          {localizedField('description', 'en', `${t('dashboard:admin.teamDescription')} (EN)`, true)}
          {localizedField('description', 'rw', `${t('dashboard:admin.teamDescription')} (RW)`, true)}
          {localizedField('focus', 'en', `${t('dashboard:admin.teamFocus')} (EN)`)}
          {localizedField('focus', 'rw', `${t('dashboard:admin.teamFocus')} (RW)`)}
        </div>
        <label className="inline-flex items-center gap-2 text-sm text-[#174B3A]">
          <Switch checked={draft.active} onCheckedChange={(active) => setDraft((current) => ({ ...current, active }))} />
          {t('dashboard:admin.teamActive')}
        </label>
        <div className="flex flex-wrap gap-2">
          <Button type="submit">{t('common:save')}</Button>
          {editingId && (
            <Button type="button" variant="outline" onClick={() => { setEditingId(null); setDraft(EMPTY_TEAM_UNIT); }}>
              {t('common:cancel')}
            </Button>
          )}
        </div>
      </form>
      <div className="space-y-3">
        {(data?.teamUnits || []).map((unit) => (
          <article key={unit.id} className="flex flex-col gap-3 rounded-xl border border-[#DDE7E0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold text-[#0B100D]">{unit.title.en} <span className="text-sm font-normal text-[#4B5A52]">/ {unit.title.rw}</span></h2>
              <p className="mt-1 text-xs text-[#4B5A52]">{unit.key} · {unit.active ? t('dashboard:admin.teamActive') : t('dashboard:admin.teamInactive')} · {unit.targetRoute}</p>
            </div>
            <div className="flex gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => { setEditingId(unit.id); setDraft({ key: unit.key, role: unit.role, title: unit.title, description: unit.description, focus: unit.focus, targetRoute: unit.targetRoute, sortOrder: unit.sortOrder, active: unit.active }); }}>
                {t('dashboard:admin.edit')}
              </Button>
              <Button type="button" size="sm" variant="destructive" onClick={() => void remove(unit)}>{t('dashboard:admin.delete')}</Button>
            </div>
          </article>
        ))}
        {!data?.teamUnits.length && <p className="rounded-xl border border-dashed border-[#DDE7E0] bg-white p-5 text-sm text-[#4B5A52]">{t('common:noResults')}</p>}
      </div>
    </div>
  );
}

export function AdminMediaManager() {
  const { t } = useTranslation(['dashboard', 'common']);
  const { adminToken } = useAuth();
  const { data, refetch } = useAdminOverview();
  const [editing, setEditing] = useState<MediaAsset | null>(null);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [publicId, setPublicId] = useState('');
  const [captionEn, setCaptionEn] = useState('');
  const [captionRw, setCaptionRw] = useState('');
  const [category, setCategory] = useState<MediaAsset['category']>('community');
  const [isRepresentative, setIsRepresentative] = useState(false);
  const [uploading, setUploading] = useState(false);

  const resetForm = () => {
    setEditing(null);
    setTitle('');
    setUrl('');
    setPublicId('');
    setCaptionEn('');
    setCaptionRw('');
    setCategory('community');
    setIsRepresentative(false);
  };

  const openEditor = (asset: MediaAsset) => {
    setEditing(asset);
    setTitle(asset.title);
    setUrl(asset.url);
    setPublicId(asset.publicId || '');
    setCaptionEn(asset.caption.en);
    setCaptionRw(asset.caption.rw);
    setCategory(asset.category);
    setIsRepresentative(asset.isRepresentative);
  };

  const handleSave = async () => {
    if (!adminToken || !title.trim()) return;
    if (!url.trim()) {
      toast.error(t('dashboard:admin.imageUpload.required'));
      return;
    }
    const payload: Partial<MediaAsset> = {
      title,
      url,
      publicId: publicId || undefined,
      altText: { en: title, rw: title },
      caption: { en: captionEn, rw: captionRw },
      category,
      isRepresentative,
    };
    try {
      if (editing) await adminApi.updateMedia(adminToken, editing.id, payload);
      else await adminApi.createMedia(adminToken, payload);
      resetForm();
      toast.success(t('common:save'));
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#0B100D]">
        {t('dashboard:admin.nav.media')}
      </h1>

      <div className="rounded-lg border border-[#DDE7E0] bg-white p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-[#174B3A]">
          {editing ? 'Edit Documentary Media Asset' : 'Add Documentary Media Asset'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input aria-label="Asset title" placeholder="Asset Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Input aria-label="Caption (EN)" placeholder="Caption (EN)" value={captionEn} onChange={(e) => setCaptionEn(e.target.value)} />
          <Input aria-label="Caption (RW)" placeholder="Caption (RW)" value={captionRw} onChange={(e) => setCaptionRw(e.target.value)} />
          <Select value={category} onValueChange={(v) => setCategory(v as MediaAsset['category'])}>
            <SelectTrigger aria-label="Category"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="library">Library</SelectItem>
              <SelectItem value="leadership">Leadership</SelectItem>
              <SelectItem value="entrepreneurship">Entrepreneurship</SelectItem>
              <SelectItem value="technology">Technology</SelectItem>
              <SelectItem value="community">Community</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center gap-3">
            <Switch
              checked={isRepresentative}
              onCheckedChange={setIsRepresentative}
              id="media-representative"
            />
            <Label htmlFor="media-representative">Representative Image</Label>
          </div>
        </div>
        <CloudinaryImageInput
          token={adminToken}
          value={url}
          onChange={(nextUrl) => {
            setUrl(nextUrl);
            if (!nextUrl) setPublicId('');
          }}
          onUploaded={(result) => setPublicId(result.publicId)}
          onUploadingChange={setUploading}
          label={t('dashboard:admin.imageUpload.media')}
        />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {editing && (
              <Button variant="outline" onClick={resetForm} disabled={uploading}>
                Cancel
              </Button>
            )}
            <Button onClick={handleSave} disabled={uploading}>{t('common:save')}</Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {(data?.media || []).map((m) => (
          <div key={m.id} className="rounded-lg border border-[#DDE7E0] bg-white overflow-hidden">
            <div className="aspect-[4/3] bg-[#E3EFE7]">
              <ResponsiveImage src={m.url} alt={m.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-4 flex items-start justify-between gap-3">
              <div>
                <div className="font-display text-sm font-bold text-[#0B100D]">{m.title}</div>
                <p className="text-xs text-[#4B5A52] mt-1">{m.caption.en}</p>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Edit ${m.title}`}
                  onClick={() => openEditor(m)}
                >
                  <Pencil className="h-4 w-4 text-[#174B3A]" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Delete ${m.title}`}
                  onClick={async () => {
                    if (!adminToken) return;
                    try {
                      await adminApi.deleteMedia(adminToken, m.id);
                      toast.success('Media asset deleted');
                      await refetch();
                    } catch (err) {
                      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4 text-red-700" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminPartnersManager() {
  const { t } = useTranslation(['dashboard', 'common']);
  const { adminToken } = useAuth();
  const { data, refetch } = useAdminOverview();
  const [editing, setEditing] = useState<Partner | null>(null);
  const [name, setName] = useState('');
  const [sectorEn, setSectorEn] = useState('');
  const [sectorRw, setSectorRw] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descRw, setDescRw] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [logoUploading, setLogoUploading] = useState(false);
  const [verifiedStatus, setVerifiedStatus] = useState<Partner['verifiedStatus']>('verified');

  const resetForm = () => {
    setEditing(null);
    setName('');
    setSectorEn('');
    setSectorRw('');
    setDescEn('');
    setDescRw('');
    setWebsiteUrl('');
    setLogoUrl('');
    setVerifiedStatus('verified');
  };

  const openEditor = (partner: Partner) => {
    setEditing(partner);
    setName(partner.name);
    setSectorEn(partner.sector.en);
    setSectorRw(partner.sector.rw);
    setDescEn(partner.description.en);
    setDescRw(partner.description.rw);
    setWebsiteUrl(partner.websiteUrl || '');
    setLogoUrl(partner.logoUrl || '');
    setVerifiedStatus(partner.verifiedStatus);
  };

  const handleAdd = async () => {
    if (!adminToken || !name.trim()) return;
    const payload: Partial<Partner> = {
      name,
      sector: { en: sectorEn, rw: sectorRw },
      description: { en: descEn, rw: descRw },
      websiteUrl: websiteUrl || undefined,
      logoUrl: logoUrl || undefined,
      verifiedStatus,
    };
    try {
      if (editing) await adminApi.updatePartner(adminToken, editing.id, payload);
      else await adminApi.createPartner(adminToken, payload);
      resetForm();
      toast.success(t('common:save'));
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#0B100D]">
        {t('dashboard:admin.nav.partners')}
      </h1>

      <div className="rounded-lg border border-[#DDE7E0] bg-white p-6 space-y-3">
        <h2 className="font-display text-base font-bold text-[#174B3A]">
          {editing ? 'Edit Partner' : 'Add Verified Partner'}
        </h2>
        {!editing && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setName('IshConnect');
              setSectorEn('Website Development & Technical Support');
              setSectorRw('Iterambere ry’Urubuga n’Ubufasha bwa Tekinike');
              setDescEn('IshConnect provides smart, content-based digital solutions, website development, and reliable technical support.');
              setDescRw('IshConnect itegura ibisubizo by’ikoranabuhanga bishingiye ku birimo, iterambere ry’urubuga, n’ubufasha bwa tekinike buhamye.');
              setWebsiteUrl('https://www.ishconnect.rw');
              setVerifiedStatus('verified');
            }}
          >
            Fill IshConnect details
          </Button>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input aria-label="Partner name" placeholder="Partner Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input aria-label="Sector (EN)" placeholder="Sector (EN)" value={sectorEn} onChange={(e) => setSectorEn(e.target.value)} />
          <Input aria-label="Sector (RW)" placeholder="Sector (RW)" value={sectorRw} onChange={(e) => setSectorRw(e.target.value)} />
          <Input aria-label="Description (EN)" placeholder="Description (EN)" value={descEn} onChange={(e) => setDescEn(e.target.value)} />
          <Input aria-label="Description (RW)" placeholder="Description (RW)" value={descRw} onChange={(e) => setDescRw(e.target.value)} />
          <Input aria-label="Website URL" placeholder="Website URL" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} />
          <div className="sm:col-span-3">
            <CloudinaryImageInput
              token={adminToken}
              value={logoUrl}
              onChange={setLogoUrl}
              onUploadingChange={setLogoUploading}
              label={t('dashboard:admin.imageUpload.partnerLogo')}
              fit="contain"
            />
          </div>
          <Select
            value={verifiedStatus}
            onValueChange={(v) => setVerifiedStatus(v as Partner['verifiedStatus'])}
          >
            <SelectTrigger aria-label="Verification status"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="verified">Verified</SelectItem>
              <SelectItem value="collaboration_open">Collaboration Open</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2">
            {editing && (
              <Button variant="outline" onClick={resetForm}>
                Cancel
              </Button>
            )}
            <Button onClick={handleAdd} disabled={logoUploading}>{t('common:save')}</Button>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-[#DDE7E0] bg-white divide-y divide-[#EFF4F0]">
        {(data?.partners || []).map((p) => (
          <div key={p.id} className="p-5 flex items-center justify-between gap-4">
            <div>
              <div className="font-display font-bold text-[#0B100D]">{p.name}</div>
              <div className="text-xs text-[#4B5A52] mt-0.5">
                {p.sector.en} Â· {p.verifiedStatus}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Edit ${p.name}`}
                onClick={() => openEditor(p)}
              >
                <Pencil className="h-4 w-4 text-[#174B3A]" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Delete ${p.name}`}
                onClick={async () => {
                  if (!adminToken) return;
                  try {
                    await adminApi.deletePartner(adminToken, p.id);
                    toast.success('Partner deleted');
                    await refetch();
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
                  }
                }}
              >
                <Trash2 className="h-4 w-4 text-red-700" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsManager() {
  const { t } = useTranslation(['dashboard', 'common']);
  const { adminToken, adminUser, canAdmin } = useAuth();
  const { data, refetch } = useAdminOverview();
  const settings = data?.settings;

  const [annActive, setAnnActive] = useState(settings?.announcement.active ?? true);
  const [annEn, setAnnEn] = useState(settings?.announcement.text.en || '');
  const [annRw, setAnnRw] = useState(settings?.announcement.text.rw || '');
  const [email, setEmail] = useState(settings?.contactEmail || '');
  const [phone, setPhone] = useState(settings?.contactPhone || '');
  const [address, setAddress] = useState(settings?.address || '');
  const [membershipOpen, setMembershipOpen] = useState(settings?.membershipRegistrationOpen ?? true);
  const [adminRegistrationOpen, setAdminRegistrationOpen] = useState(
    settings?.adminRegistrationOpen ?? true
  );
  const [savingAdminRegistration, setSavingAdminRegistration] = useState(false);
  const [linkedin, setLinkedin] = useState(settings?.socialLinks.linkedin || '');
  const [xLink, setXLink] = useState(settings?.socialLinks.x || '');
  const [instagram, setInstagram] = useState(settings?.socialLinks.instagram || '');
  const [youtube, setYoutube] = useState(settings?.socialLinks.youtube || '');
  const [facebook, setFacebook] = useState(settings?.socialLinks.facebook || '');

  useEffect(() => {
    if (!settings) return;
    setAnnActive(settings.announcement.active);
    setAnnEn(settings.announcement.text.en);
    setAnnRw(settings.announcement.text.rw);
    setEmail(settings.contactEmail);
    setPhone(settings.contactPhone);
    setAddress(settings.address);
    setMembershipOpen(settings.membershipRegistrationOpen);
    setAdminRegistrationOpen(settings.adminRegistrationOpen);
    setLinkedin(settings.socialLinks.linkedin || '');
    setXLink(settings.socialLinks.x || '');
    setInstagram(settings.socialLinks.instagram || '');
    setYoutube(settings.socialLinks.youtube || '');
    setFacebook(settings.socialLinks.facebook || '');
  }, [settings]);

  const [newAdmName, setNewAdmName] = useState('');
  const [newAdmEmail, setNewAdmEmail] = useState('');
  const [newAdmRole, setNewAdmRole] = useState('reviewer');
  const [newAdmPass, setNewAdmPass] = useState('');
  const [roleName, setRoleName] = useState('');
  const [roleDescription, setRoleDescription] = useState('');
  const [rolePermissions, setRolePermissions] = useState<AdminPermission[]>(['dashboard.view']);
  const [editingRole, setEditingRole] = useState<AdminRole | null>(null);
  const roles = data?.roles || [];
  const canManageAdmins = canAdmin('admins.manage');

  if (!settings) {
    return (
      <p className="text-sm text-[#4B5A52]">
        {t('common:loading')}
      </p>
    );
  }

  const saveSettings = async () => {
    if (!adminToken || !settings) return;
    try {
      await adminApi.updateSettings(adminToken, {
        contactEmail: email || settings.contactEmail,
        contactPhone: phone || settings.contactPhone,
        address,
        membershipRegistrationOpen: membershipOpen,
        socialLinks: {
          linkedin: linkedin.trim(),
          x: xLink.trim(),
          instagram: instagram.trim(),
          youtube: youtube.trim(),
          facebook: facebook.trim(),
        },
        announcement: {
          active: annActive,
          text: {
            en: annEn || settings.announcement.text.en || '',
            rw: annRw || settings.announcement.text.rw || '',
          },
          ctaLabel: settings.announcement.ctaLabel || { en: 'Apply Now', rw: 'Saba Ubu' },
          ctaLink: settings.announcement.ctaLink || '/get-involved',
        },
      });
      toast.success(t('common:save'));
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    }
  };

  const saveAdminRegistration = async () => {
    if (!adminToken || !settings) return;
    setSavingAdminRegistration(true);
    try {
      await adminApi.updateSettings(adminToken, { adminRegistrationOpen });
      toast.success(t('dashboard:admin.registration.saved'));
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    } finally {
      setSavingAdminRegistration(false);
    }
  };

  const addAdmin = async () => {
    if (!adminToken || !newAdmName || !newAdmEmail || newAdmPass.length < 8) {
      toast.error('Provide valid name, email, and 8+ character password');
      return;
    }
    try {
      await adminApi.createAdminUser(adminToken, {
        name: newAdmName,
        email: newAdmEmail,
        role: newAdmRole,
        password: newAdmPass,
      });
      setNewAdmName('');
      setNewAdmEmail('');
      setNewAdmPass('');
      toast.success('Administrator account created');
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    }
  };

  const resetRoleForm = () => {
    setEditingRole(null);
    setRoleName('');
    setRoleDescription('');
    setRolePermissions(['dashboard.view']);
  };

  const saveRole = async () => {
    if (!adminToken || roleName.trim().length < 2 || rolePermissions.length === 0) {
      toast.error('Add a role name and at least one permission');
      return;
    }
    try {
      if (editingRole) {
        await adminApi.updateAdminRole(adminToken, editingRole.id, {
          name: roleName.trim(),
          description: roleDescription.trim(),
          permissions: rolePermissions,
        });
      } else {
        await adminApi.createAdminRole(adminToken, {
          name: roleName.trim(),
          description: roleDescription.trim(),
          permissions: rolePermissions,
        });
      }
      resetRoleForm();
      toast.success(editingRole ? 'Role updated' : 'Role created');
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    }
  };

  const togglePermission = (permission: AdminPermission, checked: boolean) => {
    setRolePermissions((current) =>
      checked ? [...new Set([...current, permission])] : current.filter((item) => item !== permission)
    );
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <h1 className="font-display text-2xl font-bold text-[#0B100D]">
        {t('dashboard:admin.nav.settings')}
      </h1>

      <div className="rounded-lg border border-[#DDE7E0] bg-white p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#174B3A]">Announcement Bar & Contact</h2>
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-3">
            <Switch checked={annActive} onCheckedChange={setAnnActive} id="ann-active" />
            <Label htmlFor="ann-active">Show Announcement Bar</Label>
          </div>
          <div className="flex items-center gap-3">
            <Switch checked={membershipOpen} onCheckedChange={setMembershipOpen} id="membership-open" />
            <Label htmlFor="membership-open">Membership Registration Open</Label>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Announcement (EN)</Label>
            <Input
              aria-label="Announcement (EN)"
              value={annEn || settings.announcement.text.en || ''}
              onChange={(e) => setAnnEn(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Itangazo (RW)</Label>
            <Input
              aria-label="Itangazo (RW)"
              value={annRw || settings.announcement.text.rw || ''}
              onChange={(e) => setAnnRw(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Contact Email</Label>
            <Input aria-label="Contact email" value={email || settings.contactEmail || ''} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Contact Phone</Label>
            <Input aria-label="Contact phone" value={phone || settings.contactPhone || ''} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Address</Label>
            <Input aria-label="Address" value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>LinkedIn URL</Label>
            <Input aria-label="LinkedIn URL" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>X URL</Label>
            <Input aria-label="X URL" value={xLink} onChange={(e) => setXLink(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Instagram URL</Label>
            <Input aria-label="Instagram URL" value={instagram} onChange={(e) => setInstagram(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>YouTube URL</Label>
            <Input aria-label="YouTube URL" value={youtube} onChange={(e) => setYoutube(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Facebook URL</Label>
            <Input aria-label="Facebook URL" value={facebook} onChange={(e) => setFacebook(e.target.value)} />
          </div>
        </div>
        <Button onClick={saveSettings}>{t('common:save')}</Button>
      </div>

      <div className="rounded-lg border border-[#DDE7E0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#174B3A]">
              {t('dashboard:admin.registration.title')}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#4B5A52]">
              {settings.adminRegistrationLockedByEnv
                ? t('dashboard:admin.registration.environmentLocked')
                : adminRegistrationOpen
                  ? t('dashboard:admin.registration.openHelp')
                  : t('dashboard:admin.registration.closedHelp')}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Switch
              checked={adminRegistrationOpen}
              onCheckedChange={setAdminRegistrationOpen}
              disabled={settings.adminRegistrationLockedByEnv || savingAdminRegistration}
              id="admin-registration-open"
            />
            <Label htmlFor="admin-registration-open">
              {adminRegistrationOpen
                ? t('dashboard:admin.registration.enabled')
                : t('dashboard:admin.registration.disabled')}
            </Label>
          </div>
        </div>
        <Button
          onClick={saveAdminRegistration}
          disabled={
            savingAdminRegistration ||
            settings.adminRegistrationLockedByEnv ||
            adminRegistrationOpen === settings.adminRegistrationOpen
          }
        >
          {savingAdminRegistration
            ? t('dashboard:admin.registration.saving')
            : t('dashboard:admin.registration.save')}
        </Button>
      </div>

      <div className="rounded-lg border border-[#DDE7E0] bg-white p-6 space-y-5">
        <h2 className="font-display text-lg font-bold text-[#174B3A]">Administrators & Permissions</h2>

        {!canManageAdmins ? (
          <p className="rounded-lg bg-[#F6F8F5] p-4 text-sm text-[#4B5A52]">
            Your role can update site settings but cannot manage administrator accounts or roles.
          </p>
        ) : (
          <>
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold uppercase tracking-wide text-[#174B3A]">Roles</h3>
                <Button variant="outline" size="sm" onClick={resetRoleForm}>
                  New role
                </Button>
              </div>
              <div className="divide-y divide-[#EFF4F0] rounded-lg border border-[#EFF4F0]">
                {roles.map((role) => (
                  <div key={role.id} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[#0B100D]">
                        {role.name}{' '}
                        {role.isSystem && (
                          <span className="ml-1 rounded bg-[#F1F6F2] px-1.5 py-0.5 text-[10px] uppercase text-[#174B3A]">
                            built-in
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#4B5A52]">
                        {role.permissions.length} permission{role.permissions.length === 1 ? '' : 's'} · {role.description || 'Custom access'}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      {role.id !== 'admin' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Edit ${role.name}`}
                          onClick={() => {
                            setEditingRole(role);
                            setRoleName(role.name);
                            setRoleDescription(role.description);
                            setRolePermissions(role.permissions);
                          }}
                        >
                          <Pencil className="h-4 w-4 text-[#174B3A]" />
                        </Button>
                      )}
                      {!role.isSystem && (
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Delete ${role.name}`}
                          onClick={async () => {
                            if (!adminToken) return;
                            try {
                              await adminApi.deleteAdminRole(adminToken, role.id);
                              toast.success('Role deleted');
                              await refetch();
                            } catch (err) {
                              toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-red-700" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-[#DDE7E0] bg-[#F6F8F5] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#174B3A]">
                    {editingRole ? `Edit ${editingRole.name}` : 'Create a custom role'}
                  </p>
                  <label className="flex items-center gap-2 text-xs font-semibold text-[#174B3A]">
                    <Checkbox
                      checked={rolePermissions.length === ALL_ADMIN_PERMISSIONS.length}
                      onCheckedChange={(checked) =>
                        setRolePermissions(checked === true ? [...ALL_ADMIN_PERMISSIONS] : [])
                      }
                    />
                    All permissions
                  </label>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Input aria-label="Role name" placeholder="Role name" value={roleName} onChange={(e) => setRoleName(e.target.value)} />
                  <Input aria-label="Role description" placeholder="Description" value={roleDescription} onChange={(e) => setRoleDescription(e.target.value)} />
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {ADMIN_PERMISSIONS.map((permission) => (
                    <label
                      key={permission.key}
                      className="flex items-start gap-2 rounded-md border border-[#E6EDE9] bg-white p-2.5 text-xs text-[#0B100D]"
                    >
                      <Checkbox
                        checked={rolePermissions.includes(permission.key)}
                        onCheckedChange={(checked) => togglePermission(permission.key, checked === true)}
                      />
                      <span>
                        <span className="block font-semibold">{permission.label}</span>
                        <span className="block text-[#4B5A52]">{permission.description}</span>
                      </span>
                    </label>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Button onClick={saveRole}>{editingRole ? 'Save role' : 'Create role'}</Button>
                  {editingRole && (
                    <Button variant="outline" onClick={resetRoleForm}>
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-[#EFF4F0] pt-5 space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wide text-[#174B3A]">Administrator accounts</h3>
              <div className="divide-y divide-[#EFF4F0]">
                {(data?.admins || []).map((a) => (
                  <div key={a.id} className="flex flex-col gap-2 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#0B100D]">{a.name} ({a.email})</p>
                      <p className="text-xs text-[#4B5A52]">{a.status === 'suspended' ? 'Suspended' : 'Active'}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Select
                        value={a.role}
                        onValueChange={async (role) => {
                          if (!adminToken) return;
                          try {
                            await adminApi.updateAdminUser(adminToken, a.id, { role });
                            toast.success('Administrator role updated');
                            await refetch();
                          } catch (err) {
                            toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
                          }
                        }}
                      >
                        <SelectTrigger aria-label={`Role for ${a.name}`} className="w-44"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {roles.map((role) => (
                            <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {adminUser?.sub !== a.id && (
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Remove ${a.email}`}
                          onClick={async () => {
                            if (!adminToken) return;
                            try {
                              await adminApi.deleteAdminUser(adminToken, a.id);
                              toast.success('Administrator removed');
                              await refetch();
                            } catch (err) {
                              toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-red-700" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-3 border-t border-[#EFF4F0] pt-3 sm:grid-cols-2 lg:grid-cols-4">
                <Input aria-label="Full name" placeholder="Full Name" value={newAdmName} onChange={(e) => setNewAdmName(e.target.value)} />
                <Input aria-label="Email" placeholder="Email" value={newAdmEmail} onChange={(e) => setNewAdmEmail(e.target.value)} />
                <Select value={newAdmRole} onValueChange={setNewAdmRole}>
                  <SelectTrigger aria-label="Role"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex gap-2">
                  <Input aria-label="Password" type="password" placeholder="Password (8+)" value={newAdmPass} onChange={(e) => setNewAdmPass(e.target.value)} />
                  <Button onClick={addAdmin}>Add</Button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
