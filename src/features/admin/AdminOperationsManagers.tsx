import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Switch } from '@/src/components/ui/switch';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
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

export function AdminMembersManager() {
  const { t } = useTranslation(['dashboard', 'forms', 'common']);
  const { adminToken } = useAuth();
  const { data, refetch } = useAdminOverview();
  const [appsPage, setAppsPage] = useState(1);
  const [membersPage, setMembersPage] = useState(1);

  const reviewApp = async (id: string, status: 'approved' | 'needs_info' | 'declined') => {
    if (!adminToken) return;
    await adminApi.reviewApplication(adminToken, id, { status });
    toast.success(`Application marked ${status}`);
    await refetch();
  };

  const approveMember = async (id: string, status: 'approved' | 'suspended') => {
    if (!adminToken) return;
    await adminApi.updateMemberAdmin(adminToken, id, { status });
    toast.success(`Member status updated to ${status}`);
    await refetch();
  };

  const pagedApps = paginateItems(data?.applications || [], appsPage, 5);
  const pagedMembers = paginateItems(data?.members || [], membersPage, 5);

  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-bold text-[#222C29]">
        {t('dashboard:admin.nav.members')}
      </h1>

      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold text-[#174B3A]">
          Membership Applications ({data?.applications.length || 0})
        </h2>
        <div className="rounded-lg border border-[#D8E2DC] bg-white p-5 space-y-4">
          {pagedApps.totalItems === 0 ? (
            <p className="text-sm text-[#4D5B56]">{t('common:noResults')}</p>
          ) : (
            <div className="divide-y divide-[#EEF2EE]">
              {pagedApps.items.map((app) => (
                <div
                  key={app.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-start justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="font-display font-bold text-[#222C29]">
                      {app.fullName} ·{' '}
                      <span className="text-[#174B3A]">
                        {app.memberCategory ? t(`forms:options.memberCategories.${app.memberCategory}`) : app.track}
                      </span>
                    </div>
                    <div className="text-xs text-[#4D5B56]">
                      {app.email} · {app.phone} · {app.district} · Status: <strong>{app.status}</strong>
                    </div>
                    {(app.schoolUniversity || app.fieldOfStudy || app.graduationYear) && (
                      <div className="text-xs text-[#174B3A] font-medium">
                        {app.schoolUniversity} · {app.fieldOfStudy} ({app.graduationYear})
                      </div>
                    )}
                    {app.careerGoal && (
                      <p className="text-xs text-[#222C29]">
                        <strong>Goal:</strong> {app.careerGoal}
                      </p>
                    )}
                    {app.achievementsSummary && (
                      <p className="text-xs text-[#222C29]">
                        <strong>Achievements:</strong> {app.achievementsSummary}
                      </p>
                    )}
                    {app.intellectualPropertyNote && (
                      <p className="text-xs text-[#222C29]">
                        <strong>Pillar 5 IP Note:</strong> {app.intellectualPropertyNote}
                      </p>
                    )}
                    <p className="text-xs text-[#4D5B56] pt-0.5">{app.motivation}</p>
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
        <div className="rounded-lg border border-[#D8E2DC] bg-white p-5 space-y-4">
          {pagedMembers.totalItems === 0 ? (
            <p className="text-sm text-[#4D5B56]">{t('common:noResults')}</p>
          ) : (
            <div className="divide-y divide-[#EEF2EE]">
              {pagedMembers.items.map((m) => (
                <div
                  key={m.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-display font-bold text-[#222C29]">{m.fullName}</div>
                    <div className="text-xs text-[#4D5B56]">
                      {m.email} · {m.district} · Status: <strong>{m.status}</strong> · Public:{' '}
                      {m.visibility.profilePublic ? 'Opted In' : 'Private'}
                    </div>
                    {m.schoolUniversity && (
                      <div className="text-xs text-[#174B3A] mt-0.5">
                        {m.schoolUniversity} · {m.fieldOfStudy} ({m.graduationYear})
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
      <h1 className="font-display text-2xl font-bold text-[#222C29]">
        {t('dashboard:admin.nav.mentorship')}
      </h1>

      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#174B3A]">
          Mentor Candidates ({mentorApps.length})
        </h2>
        <div className="rounded-lg border border-[#D8E2DC] bg-white p-5 space-y-4">
          {pagedMentors.totalItems === 0 ? (
            <p className="text-sm text-[#4D5B56]">{t('common:noResults')}</p>
          ) : (
            <div className="divide-y divide-[#EEF2EE]">
              {pagedMentors.items.map((m) => (
                <div key={m.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="font-bold text-[#222C29]">{m.fullName}</div>
                  <div className="text-xs text-[#4D5B56]">
                    {m.email} · {m.skills} · {m.status}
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
        <div className="rounded-lg border border-[#D8E2DC] bg-white p-5 space-y-4">
          {pagedInquiries.totalItems === 0 ? (
            <p className="text-sm text-[#4D5B56]">{t('common:noResults')}</p>
          ) : (
            <div className="divide-y divide-[#EEF2EE]">
              {pagedInquiries.items.map((inq) => (
                <div
                  key={inq.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-bold text-[#222C29]">
                      {inq.subject} ({inq.inquiryType})
                    </div>
                    <div className="text-xs text-[#4D5B56]">
                      {inq.fullName} · {inq.email}
                      {inq.phone ? ` · ${inq.phone}` : ''}
                      {inq.organization ? ` · ${inq.organization}` : ''} · Status:{' '}
                      <strong>{inq.status}</strong>
                    </div>
                    <p className="text-xs text-[#222C29] mt-1">{inq.message}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      if (!adminToken) return;
                      await adminApi.updateInquiry(adminToken, inq.id, 'responded');
                      await refetch();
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
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [captionEn, setCaptionEn] = useState('');
  const [captionRw, setCaptionRw] = useState('');

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_200_000) {
      toast.error('Image must be under 1.2 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!adminToken || !title.trim() || !url.trim()) return;
    try {
      await adminApi.createMedia(adminToken, {
        title,
        url,
        altText: { en: title, rw: title },
        caption: { en: captionEn, rw: captionRw },
        category: 'community',
        isRepresentative: false,
      });
      setTitle('');
      setUrl('');
      setCaptionEn('');
      setCaptionRw('');
      toast.success(t('common:save'));
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#222C29]">
        {t('dashboard:admin.nav.media')}
      </h1>

      <div className="rounded-lg border border-[#D8E2DC] bg-white p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-[#174B3A]">Add Documentary Media Asset</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input placeholder="Asset Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Input placeholder="Image URL or upload file below" value={url} onChange={(e) => setUrl(e.target.value)} />
          <Input placeholder="Caption (EN)" value={captionEn} onChange={(e) => setCaptionEn(e.target.value)} />
          <Input placeholder="Caption (RW)" value={captionRw} onChange={(e) => setCaptionRw(e.target.value)} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleUpload} className="max-w-xs" />
          <Button onClick={handleSave}>{t('common:save')}</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {(data?.media || []).map((m) => (
          <div key={m.id} className="rounded-lg border border-[#D8E2DC] bg-white overflow-hidden">
            <div className="aspect-[4/3] bg-[#DCE9E1]">
              <ResponsiveImage src={m.url} alt={m.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-4">
              <div className="font-display text-sm font-bold text-[#222C29]">{m.title}</div>
              <p className="text-xs text-[#4D5B56] mt-1">{m.caption.en}</p>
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
  const [name, setName] = useState('');
  const [sectorEn, setSectorEn] = useState('');
  const [sectorRw, setSectorRw] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descRw, setDescRw] = useState('');

  const handleAdd = async () => {
    if (!adminToken || !name.trim()) return;
    await adminApi.createPartner(adminToken, {
      name,
      sector: { en: sectorEn, rw: sectorRw },
      description: { en: descEn, rw: descRw },
      verifiedStatus: 'verified',
    });
    setName('');
    setSectorEn('');
    setSectorRw('');
    setDescEn('');
    setDescRw('');
    toast.success(t('common:save'));
    await refetch();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#222C29]">
        {t('dashboard:admin.nav.partners')}
      </h1>

      <div className="rounded-lg border border-[#D8E2DC] bg-white p-6 space-y-3">
        <h2 className="font-display text-base font-bold text-[#174B3A]">Add Verified Partner</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input placeholder="Partner Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="Sector (EN)" value={sectorEn} onChange={(e) => setSectorEn(e.target.value)} />
          <Input placeholder="Sector (RW)" value={sectorRw} onChange={(e) => setSectorRw(e.target.value)} />
          <Input placeholder="Description (EN)" value={descEn} onChange={(e) => setDescEn(e.target.value)} />
          <Input placeholder="Description (RW)" value={descRw} onChange={(e) => setDescRw(e.target.value)} />
          <Button onClick={handleAdd}>{t('common:save')}</Button>
        </div>
      </div>

      <div className="rounded-lg border border-[#D8E2DC] bg-white divide-y divide-[#EEF2EE]">
        {(data?.partners || []).map((p) => (
          <div key={p.id} className="p-5">
            <div className="font-display font-bold text-[#222C29]">{p.name}</div>
            <div className="text-xs text-[#4D5B56] mt-0.5">
              {p.sector.en} · {p.verifiedStatus}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsManager() {
  const { t } = useTranslation(['dashboard', 'common']);
  const { adminToken } = useAuth();
  const { data, refetch } = useAdminOverview();

  const [annActive, setAnnActive] = useState(data?.settings.announcement.active ?? true);
  const [annEn, setAnnEn] = useState(data?.settings.announcement.text.en || '');
  const [annRw, setAnnRw] = useState(data?.settings.announcement.text.rw || '');
  const [email, setEmail] = useState(data?.settings.contactEmail || '');
  const [phone, setPhone] = useState(data?.settings.contactPhone || '');

  const [newAdmName, setNewAdmName] = useState('');
  const [newAdmEmail, setNewAdmEmail] = useState('');
  const [newAdmRole, setNewAdmRole] = useState<'admin' | 'editor' | 'reviewer'>('editor');
  const [newAdmPass, setNewAdmPass] = useState('');

  const saveSettings = async () => {
    if (!adminToken) return;
    await adminApi.updateSettings(adminToken, {
      contactEmail: email || data?.settings.contactEmail,
      contactPhone: phone || data?.settings.contactPhone,
      announcement: {
        active: annActive,
        text: {
          en: annEn || data?.settings.announcement.text.en || '',
          rw: annRw || data?.settings.announcement.text.rw || '',
        },
        ctaLabel: data?.settings.announcement.ctaLabel || { en: 'Apply Now', rw: 'Saba Ubu' },
        ctaLink: data?.settings.announcement.ctaLink || '/get-involved',
      },
    });
    toast.success(t('common:save'));
    await refetch();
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

  return (
    <div className="space-y-8 max-w-4xl">
      <h1 className="font-display text-2xl font-bold text-[#222C29]">
        {t('dashboard:admin.nav.settings')}
      </h1>

      <div className="rounded-lg border border-[#D8E2DC] bg-white p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#174B3A]">Announcement Bar & Contact</h2>
        <div className="flex items-center gap-3">
          <Switch checked={annActive} onCheckedChange={setAnnActive} id="ann-active" />
          <Label htmlFor="ann-active">Show Announcement Bar</Label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Announcement (EN)</Label>
            <Input
              value={annEn || data?.settings.announcement.text.en || ''}
              onChange={(e) => setAnnEn(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Itangazo (RW)</Label>
            <Input
              value={annRw || data?.settings.announcement.text.rw || ''}
              onChange={(e) => setAnnRw(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Contact Email</Label>
            <Input value={email || data?.settings.contactEmail || ''} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Contact Phone</Label>
            <Input value={phone || data?.settings.contactPhone || ''} onChange={(e) => setPhone(e.target.value)} />
          </div>
        </div>
        <Button onClick={saveSettings}>{t('common:save')}</Button>
      </div>

      <div className="rounded-lg border border-[#D8E2DC] bg-white p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#174B3A]">Administrators & Permissions</h2>
        <div className="divide-y divide-[#EEF2EE]">
          {(data?.admins || []).map((a) => (
            <div key={a.id} className="py-2.5 flex items-center justify-between text-sm">
              <span>{a.name} ({a.email})</span>
              <span className="font-semibold text-[#174B3A]">{a.role}</span>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3 border-t border-[#EEF2EE]">
          <Input placeholder="Full Name" value={newAdmName} onChange={(e) => setNewAdmName(e.target.value)} />
          <Input placeholder="Email" value={newAdmEmail} onChange={(e) => setNewAdmEmail(e.target.value)} />
          <Select value={newAdmRole} onValueChange={(v) => setNewAdmRole(v as 'admin' | 'editor' | 'reviewer')}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="editor">Bilingual Editor</SelectItem>
              <SelectItem value="reviewer">Membership Reviewer</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Input type="password" placeholder="Password (8+)" value={newAdmPass} onChange={(e) => setNewAdmPass(e.target.value)} />
            <Button onClick={addAdmin}>Add</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
