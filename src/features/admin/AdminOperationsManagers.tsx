import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Mail, Pencil, Phone, Trash2 } from 'lucide-react';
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
import type { AdminPermission, AdminRole, MediaAsset, Partner } from '@/src/types/foundation';
import { ADMIN_PERMISSIONS, ALL_ADMIN_PERMISSIONS } from '@/src/lib/adminPermissions';

export function AdminMembersManager() {
  const { t } = useTranslation(['dashboard', 'forms', 'common']);
  const { adminToken } = useAuth();
  const { data, refetch } = useAdminOverview();
  const [appsPage, setAppsPage] = useState(1);
  const [membersPage, setMembersPage] = useState(1);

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

  const pagedApps = paginateItems(data?.applications || [], appsPage, 5);
  const pagedMembers = paginateItems(data?.members || [], membersPage, 5);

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
                    <div className="font-display font-bold text-[#0B100D]">
                      {app.fullName} ·{' '}
                      <span className="text-[#174B3A]">
                        {t(`forms:options.tracks.${app.track}`)}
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
                      <span>{t('dashboard:admin.applicationStatus')}: <strong>{t(`dashboard:admin.applicationStatuses.${app.status}`)}</strong></span>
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
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <Button size="sm" onClick={() => reviewApp(app.id, 'approved')}>
                      {t('dashboard:admin.approve')}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => reviewApp(app.id, 'needs_info')}>
                      {t('dashboard:admin.requestInfo')}
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => reviewApp(app.id, 'declined')}>
                      {t('dashboard:admin.decline')}
                    </Button>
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
        <div className="rounded-lg border border-[#DDE7E0] bg-white p-5 space-y-4">
          {pagedMembers.totalItems === 0 ? (
            <p className="text-sm text-[#4B5A52]">{t('common:noResults')}</p>
          ) : (
            <div className="divide-y divide-[#EFF4F0]">
              {pagedMembers.items.map((m) => (
                <div
                  key={m.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-display font-bold text-[#0B100D]">{m.fullName}</div>
                    <div className="text-xs text-[#4B5A52]">
                      {m.email} Â· {m.district} Â· Status: <strong>{m.status}</strong> Â· Public:{' '}
                      {m.visibility.profilePublic ? 'Opted In' : 'Private'}
                    </div>
                    {m.schoolUniversity && (
                      <div className="text-xs text-[#174B3A] mt-0.5">
                        {m.schoolUniversity} Â· {m.fieldOfStudy} ({m.graduationYear})
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => approveMember(m.id, 'approved')}>
                      {t('dashboard:admin.approve')}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => approveMember(m.id, 'suspended')}>
                      Suspend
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
          <Input placeholder="Asset Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Input placeholder="Caption (EN)" value={captionEn} onChange={(e) => setCaptionEn(e.target.value)} />
          <Input placeholder="Caption (RW)" value={captionRw} onChange={(e) => setCaptionRw(e.target.value)} />
          <Select value={category} onValueChange={(v) => setCategory(v as MediaAsset['category'])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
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
          <Input placeholder="Partner Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="Sector (EN)" value={sectorEn} onChange={(e) => setSectorEn(e.target.value)} />
          <Input placeholder="Sector (RW)" value={sectorRw} onChange={(e) => setSectorRw(e.target.value)} />
          <Input placeholder="Description (EN)" value={descEn} onChange={(e) => setDescEn(e.target.value)} />
          <Input placeholder="Description (RW)" value={descRw} onChange={(e) => setDescRw(e.target.value)} />
          <Input placeholder="Website URL" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} />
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
            <SelectTrigger><SelectValue /></SelectTrigger>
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
              value={annEn || settings.announcement.text.en || ''}
              onChange={(e) => setAnnEn(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Itangazo (RW)</Label>
            <Input
              value={annRw || settings.announcement.text.rw || ''}
              onChange={(e) => setAnnRw(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Contact Email</Label>
            <Input value={email || settings.contactEmail || ''} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Contact Phone</Label>
            <Input value={phone || settings.contactPhone || ''} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Address</Label>
            <Input value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>LinkedIn URL</Label>
            <Input value={linkedin} onChange={(e) => setLinkedin(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>X URL</Label>
            <Input value={xLink} onChange={(e) => setXLink(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Instagram URL</Label>
            <Input value={instagram} onChange={(e) => setInstagram(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>YouTube URL</Label>
            <Input value={youtube} onChange={(e) => setYoutube(e.target.value)} />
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
                  <Input placeholder="Role name" value={roleName} onChange={(e) => setRoleName(e.target.value)} />
                  <Input placeholder="Description" value={roleDescription} onChange={(e) => setRoleDescription(e.target.value)} />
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
                        <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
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
                <Input placeholder="Full Name" value={newAdmName} onChange={(e) => setNewAdmName(e.target.value)} />
                <Input placeholder="Email" value={newAdmEmail} onChange={(e) => setNewAdmEmail(e.target.value)} />
                <Select value={newAdmRole} onValueChange={setNewAdmRole}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex gap-2">
                  <Input type="password" placeholder="Password (8+)" value={newAdmPass} onChange={(e) => setNewAdmPass(e.target.value)} />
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
