import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input, Textarea } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Switch } from '@/src/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/src/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/src/components/ui/select';
import { useAuth } from '@/src/app/authContext';
import { CloudinaryImageInput } from '@/src/components/admin/CloudinaryImageInput';
import { useAdminOverview } from '@/src/hooks/useFoundationData';
import { adminApi } from '@/src/services/api';
import { computeTranslationCompleteness } from '@/src/utils/cmsHelpers';
import type {
  ArticleStatus,
  CmsPage,
  NewsArticle,
  NewsCategory,
  Opportunity,
  OpportunityCategory,
  PillarId,
  Program,
  ProgramApprovalStatus,
  ProgramCategory,
  Project,
  ProjectStatus,
} from '@/src/types/foundation';

function BilingualIndicator({ enOk, rwOk }: { enOk: boolean; rwOk: boolean }) {
  const { t } = useTranslation('dashboard');
  return (
    <span className="text-xs font-medium text-[#4B5A52]">
      {enOk ? t('admin.enReady') : 'EN Missing'} ·{' '}
      <span className={rwOk ? 'text-[#174B3A]' : 'text-[#15803D] font-semibold'}>
        {rwOk ? t('admin.rwReady') : t('admin.rwMissing')}
      </span>
    </span>
  );
}

export function AdminPagesManager() {
  const { t } = useTranslation(['dashboard', 'common']);
  const { adminToken } = useAuth();
  const { data, refetch } = useAdminOverview();
  const [editing, setEditing] = useState<CmsPage | null>(null);
  const [open, setOpen] = useState(false);

  const [titleEn, setTitleEn] = useState('');
  const [titleRw, setTitleRw] = useState('');
  const [subEn, setSubEn] = useState('');
  const [subRw, setSubRw] = useState('');
  const [bodyEn, setBodyEn] = useState('');
  const [bodyRw, setBodyRw] = useState('');
  const [slug, setSlug] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageUploading, setImageUploading] = useState(false);
  const [status, setStatus] = useState<ArticleStatus>('draft');
  const [saving, setSaving] = useState(false);

  const openEditor = (page?: CmsPage, presetSlug = '') => {
    setEditing(page || null);
    setSlug(page?.slug || presetSlug);
    setTitleEn(page?.title.en || '');
    setTitleRw(page?.title.rw || '');
    setSubEn(page?.subtitle.en || '');
    setSubRw(page?.subtitle.rw || '');
    setBodyEn(page?.body.en || '');
    setBodyRw(page?.body.rw || '');
    setImageUrl(page?.imageUrl || '');
    setStatus(page?.status || (presetSlug ? 'published' : 'draft'));
    setOpen(true);
  };

  const handleSave = async () => {
    if (saving || imageUploading) return;
    if (!adminToken) {
      toast.error(t('common:errorLoading'));
      return;
    }
    if (!titleEn.trim()) {
      toast.error(t('dashboard:admin.englishTitleRequired'));
      return;
    }
    const payload = {
      slug: slug.trim() || undefined,
      title: { en: titleEn, rw: titleRw },
      subtitle: { en: subEn, rw: subRw },
      body: { en: bodyEn, rw: bodyRw },
      seoDescription: { en: subEn, rw: subRw },
      imageUrl,
      status,
    };
    setSaving(true);
    try {
      if (editing) await adminApi.updatePage(adminToken, editing.id, payload);
      else await adminApi.createPage(adminToken, payload);
      toast.success(
        editing ? t('dashboard:admin.pageUpdated') : t('dashboard:admin.pageCreated')
      );
      setOpen(false);
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    } finally {
      setSaving(false);
    }
  };

  const homeHeroPage = data?.pages.find((page) => page.slug === 'home-hero');
  const aboutPage = data?.pages.find((page) => page.slug === 'about');
  const impactPage = data?.pages.find((page) => page.slug === 'impact');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-[#0B100D]">
          {t('dashboard:admin.nav.pages')}
        </h1>
        <Button onClick={() => openEditor()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t('dashboard:admin.createNew')}</span>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[#DDE7E0] bg-white p-5">
          <h2 className="font-display font-bold text-[#174B3A]">
            {t('dashboard:admin.homeHeroContent')}
          </h2>
          <p className="mt-1 text-sm text-[#4B5A52]">
            {t('dashboard:admin.homeHeroContentDescription')}
          </p>
          <Button
            className="mt-4"
            variant="outline"
            onClick={() => openEditor(homeHeroPage, 'home-hero')}
          >
            {homeHeroPage ? t('dashboard:admin.edit') : t('dashboard:admin.createNew')}
          </Button>
        </div>
        <div className="rounded-xl border border-[#DDE7E0] bg-white p-5">
          <h2 className="font-display font-bold text-[#174B3A]">
            {t('dashboard:admin.aboutPageContent')}
          </h2>
          <p className="mt-1 text-sm text-[#4B5A52]">
            {t('dashboard:admin.aboutPageContentDescription')}
          </p>
          <Button
            className="mt-4"
            variant="outline"
            onClick={() => openEditor(aboutPage, 'about')}
          >
            {aboutPage ? t('dashboard:admin.edit') : t('dashboard:admin.createNew')}
          </Button>
        </div>
        <div className="rounded-xl border border-[#DDE7E0] bg-white p-5">
          <h2 className="font-display font-bold text-[#174B3A]">
            {t('dashboard:admin.impactPageContent')}
          </h2>
          <p className="mt-1 text-sm text-[#4B5A52]">
            {t('dashboard:admin.impactPageContentDescription')}
          </p>
          <Button
            className="mt-4"
            variant="outline"
            onClick={() => openEditor(impactPage, 'impact')}
          >
            {impactPage ? t('dashboard:admin.edit') : t('dashboard:admin.createNew')}
          </Button>
        </div>
        <div className="rounded-xl border border-[#DDE7E0] bg-white p-5">
          <h2 className="font-display font-bold text-[#174B3A]">
            {t('dashboard:admin.teamPageContent')}
          </h2>
          <p className="mt-1 text-sm text-[#4B5A52]">
            {t('dashboard:admin.teamPageContentDescription')}
          </p>
          <Button asChild className="mt-4" variant="outline">
            <Link to="/admin/team">{t('dashboard:admin.edit')}</Link>
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-[#DDE7E0] bg-white divide-y divide-[#EFF4F0]">
        {(data?.pages || []).map((p) => {
          const comp = computeTranslationCompleteness([
            { key: 'title', value: p.title },
            { key: 'body', value: p.body },
          ]);
          return (
            <div key={p.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-display font-bold text-[#0B100D]">{p.title.en}</div>
                <div className="text-xs text-[#4B5A52] mt-1 flex flex-wrap gap-2">
                  <span>/{p.slug}</span>
                  <span>·</span>
                  <span>{p.status}</span>
                  <span>·</span>
                  <BilingualIndicator enOk={comp.enComplete} rwOk={comp.rwComplete} />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => openEditor(p)}>
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('dashboard:admin.edit')}</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Delete ${p.title.en}`}
                  onClick={async () => {
                    if (!adminToken) return;
                    try {
                      await adminApi.deletePage(adminToken, p.id);
                      toast.success('Page deleted');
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
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? t('dashboard:admin.edit') : t('dashboard:admin.createNew')}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-[#4B5A52]">{t('dashboard:admin.pageContentHint')}</p>
          <Tabs defaultValue="en">
            <TabsList className="mb-4">
              <TabsTrigger value="en">English (EN)</TabsTrigger>
              <TabsTrigger value="rw">Kinyarwanda (RW)</TabsTrigger>
            </TabsList>
            <TabsContent value="en" className="space-y-3">
              <Label>{t('dashboard:admin.pageSlug')}</Label>
              <Input aria-label="Page slug" value={slug} onChange={(e) => setSlug(e.target.value)} />
              <Label>Title (EN)</Label>
              <Input aria-label="Title (EN)" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} />
              <Label>Subtitle (EN)</Label>
              <Input aria-label="Subtitle (EN)" value={subEn} onChange={(e) => setSubEn(e.target.value)} />
              <Label>Body (EN)</Label>
              <Textarea aria-label="Body (EN)" rows={5} value={bodyEn} onChange={(e) => setBodyEn(e.target.value)} />
            </TabsContent>
            <TabsContent value="rw" className="space-y-3">
              <Label>Umutwe (RW)</Label>
              <Input aria-label="Title (RW)" value={titleRw} onChange={(e) => setTitleRw(e.target.value)} />
              <Label>Incamake (RW)</Label>
              <Input aria-label="Subtitle (RW)" value={subRw} onChange={(e) => setSubRw(e.target.value)} />
              <Label>Inyandiko (RW)</Label>
              <Textarea aria-label="Body (RW)" rows={5} value={bodyRw} onChange={(e) => setBodyRw(e.target.value)} />
            </TabsContent>
          </Tabs>
          <CloudinaryImageInput
            token={adminToken}
            value={imageUrl}
            onChange={setImageUrl}
            onUploadingChange={setImageUploading}
            label={t('dashboard:admin.imageUpload.page')}
          />
          <div className="flex items-center justify-between pt-3">
            <Select value={status} onValueChange={(v) => setStatus(v as ArticleStatus)}>
              <SelectTrigger aria-label="Status" className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleSave} disabled={saving || imageUploading}>
              {saving ? t('dashboard:admin.saving') : t('common:save')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AdminProgramsManager() {
  const { t } = useTranslation(['dashboard', 'common']);
  const { adminToken } = useAuth();
  const { data, refetch } = useAdminOverview();
  const [editing, setEditing] = useState<Program | null>(null);
  const [open, setOpen] = useState(false);

  const [titleEn, setTitleEn] = useState('');
  const [titleRw, setTitleRw] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [summaryRw, setSummaryRw] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descRw, setDescRw] = useState('');
  const [category, setCategory] = useState<ProgramCategory>('leadership-academy');
  const [pillarId, setPillarId] = useState<PillarId>('leadership');
  const [approvalStatus, setApprovalStatus] = useState<ProgramApprovalStatus>('pending_approval');
  const [approvedByBoard, setApprovedByBoard] = useState(false);
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imageUploading, setImageUploading] = useState(false);

  const openEditor = (p?: Program) => {
    setEditing(p || null);
    setTitleEn(p?.title.en || '');
    setTitleRw(p?.title.rw || '');
    setSummaryEn(p?.summary.en || '');
    setSummaryRw(p?.summary.rw || '');
    setDescEn(p?.description.en || '');
    setDescRw(p?.description.rw || '');
    setCategory(p?.category || 'leadership-academy');
    setPillarId(p?.pillarId || 'leadership');
    setApprovalStatus(p?.approvalStatus || 'pending_approval');
    setApprovedByBoard(Boolean(p?.approvedByBoard));
    setRegistrationOpen(Boolean(p?.registrationOpen));
    setImageUrl(p?.imageUrl || '');
    setOpen(true);
  };

  const handleSave = async () => {
    if (!adminToken || !titleEn.trim()) return;
    const payload = {
      title: { en: titleEn, rw: titleRw },
      summary: { en: summaryEn, rw: summaryRw },
      description: { en: descEn, rw: descRw },
      imageUrl,
      imageCaption: { en: titleEn, rw: titleRw || titleEn },
      category,
      pillarId,
      approvalStatus,
      approvedByBoard,
      registrationOpen,
    };
    try {
      if (editing) await adminApi.updateProgram(adminToken, editing.id, payload);
      else await adminApi.createProgram(adminToken, payload);
      toast.success(t('common:save'));
      setOpen(false);
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-[#0B100D]">
          {t('dashboard:admin.nav.programs')}
        </h1>
        <Button onClick={() => openEditor()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t('dashboard:admin.createNew')}</span>
        </Button>
      </div>

      <div className="rounded-lg border border-[#DDE7E0] bg-white divide-y divide-[#EFF4F0]">
        {(data?.programs || []).map((p) => {
          const comp = computeTranslationCompleteness([
            { key: 'title', value: p.title },
            { key: 'summary', value: p.summary },
          ]);
          return (
            <div key={p.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-display font-bold text-[#0B100D]">{p.title.en}</div>
                <div className="text-xs text-[#4B5A52] mt-1 flex flex-wrap gap-2">
                  <span>{p.approvalStatus}</span>
                  <span>·</span>
                  <span>{p.approvedByBoard ? 'Board Approved' : 'Internal Proposal'}</span>
                  <span>·</span>
                  <BilingualIndicator enOk={comp.enComplete} rwOk={comp.rwComplete} />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => openEditor(p)}>
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('dashboard:admin.edit')}</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Delete ${p.title.en}`}
                  onClick={async () => {
                    if (!adminToken) return;
                    try {
                      await adminApi.deleteProgram(adminToken, p.id);
                      toast.success('Program deleted');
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
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? t('dashboard:admin.edit') : t('dashboard:admin.createNew')}</DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="en">
            <TabsList className="mb-4">
              <TabsTrigger value="en">English (EN)</TabsTrigger>
              <TabsTrigger value="rw">Kinyarwanda (RW)</TabsTrigger>
            </TabsList>
            <TabsContent value="en" className="space-y-3">
              <Label>Program Title (EN)</Label>
              <Input aria-label="Title (EN)" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} />
              <Label>Summary (EN)</Label>
              <Textarea aria-label="Summary (EN)" rows={2} value={summaryEn} onChange={(e) => setSummaryEn(e.target.value)} />
              <Label>Full Description (EN)</Label>
              <Textarea aria-label="Description (EN)" rows={4} value={descEn} onChange={(e) => setDescEn(e.target.value)} />
            </TabsContent>
            <TabsContent value="rw" className="space-y-3">
              <Label>Izina rya Gahunda (RW)</Label>
              <Input aria-label="Title (RW)" value={titleRw} onChange={(e) => setTitleRw(e.target.value)} />
              <Label>Incamake (RW)</Label>
              <Textarea aria-label="Summary (RW)" rows={2} value={summaryRw} onChange={(e) => setSummaryRw(e.target.value)} />
              <Label>Ibisobanuro Birambuye (RW)</Label>
              <Textarea aria-label="Description (RW)" rows={4} value={descRw} onChange={(e) => setDescRw(e.target.value)} />
            </TabsContent>
          </Tabs>

          <CloudinaryImageInput
            token={adminToken}
            value={imageUrl}
            onChange={setImageUrl}
            onUploadingChange={setImageUploading}
            label={t('dashboard:admin.imageUpload.program')}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div>
              <Label className="mb-1 block">Pillar</Label>
              <Select value={pillarId} onValueChange={(v) => setPillarId(v as PillarId)}>
                <SelectTrigger aria-label="Pillar"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="youth-database">Youth Database</SelectItem>
                  <SelectItem value="youth-development">Holistic Development</SelectItem>
                  <SelectItem value="leadership">Leadership</SelectItem>
                  <SelectItem value="investment">Investment & Entrepreneurship</SelectItem>
                  <SelectItem value="achievements">Achievements</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1 block">Category</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as ProgramCategory)}>
                <SelectTrigger aria-label="Category"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="leadership-academy">Leadership Academy</SelectItem>
                  <SelectItem value="youth-mentorship">Youth Mentorship</SelectItem>
                  <SelectItem value="wellness">Physical & Mental Wellness</SelectItem>
                  <SelectItem value="financial-literacy">Financial Literacy</SelectItem>
                  <SelectItem value="innovation-entrepreneurship">Innovation & Entrepreneurship</SelectItem>
                  <SelectItem value="bootcamps">Youth Bootcamps</SelectItem>
                  <SelectItem value="community-engagement">Community Engagement</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1 block">Approval Status</Label>
              <Select value={approvalStatus} onValueChange={(v) => setApprovalStatus(v as ProgramApprovalStatus)}>
                <SelectTrigger aria-label="Approval status"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending_approval">Pending Board Approval</SelectItem>
                  <SelectItem value="approved_active">Approved · Active</SelectItem>
                  <SelectItem value="approved_upcoming">Approved · Upcoming</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#EFF4F0]">
            <div className="flex items-center gap-3">
              <Switch checked={approvedByBoard} onCheckedChange={setApprovedByBoard} id="board-app" />
              <Label htmlFor="board-app">Board Authorized for Public Display</Label>
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={registrationOpen} onCheckedChange={setRegistrationOpen} id="reg-open" />
              <Label htmlFor="reg-open">Registration Open</Label>
            </div>
            <Button onClick={handleSave} disabled={imageUploading}>{t('common:save')}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AdminProjectsManager() {
  const { t } = useTranslation(['dashboard', 'common']);
  const { adminToken } = useAuth();
  const { data, refetch } = useAdminOverview();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [titleEn, setTitleEn] = useState('');
  const [titleRw, setTitleRw] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [summaryRw, setSummaryRw] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('in_progress');
  const [verified, setVerified] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imageUploading, setImageUploading] = useState(false);

  const openEditor = (proj?: Project) => {
    setEditing(proj || null);
    setTitleEn(proj?.title.en || '');
    setTitleRw(proj?.title.rw || '');
    setSummaryEn(proj?.summary.en || '');
    setSummaryRw(proj?.summary.rw || '');
    setStatus(proj?.status || 'in_progress');
    setVerified(Boolean(proj?.verified));
    setImageUrl(proj?.imageUrl || '');
    setOpen(true);
  };

  const handleSave = async () => {
    if (!adminToken || !titleEn.trim()) return;
    const payload = {
      title: { en: titleEn, rw: titleRw },
      summary: { en: summaryEn, rw: summaryRw },
      imageUrl,
      imageCaption: { en: titleEn, rw: titleRw || titleEn },
      status,
      verified,
    };
    if (editing) await adminApi.updateProject(adminToken, editing.id, payload);
    else await adminApi.createProject(adminToken, payload);
    toast.success(t('common:save'));
    setOpen(false);
    await refetch();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-[#0B100D]">
          {t('dashboard:admin.nav.projects')}
        </h1>
        <Button onClick={() => openEditor()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t('dashboard:admin.createNew')}</span>
        </Button>
      </div>
      <div className="rounded-lg border border-[#DDE7E0] bg-white divide-y divide-[#EFF4F0]">
        {(data?.projects || []).map((proj) => (
          <div key={proj.id} className="p-5 flex items-center justify-between gap-4">
            <div>
              <div className="font-display font-bold text-[#0B100D]">{proj.title.en}</div>
              <div className="text-xs text-[#4B5A52] mt-1">
                {proj.status} · {proj.verified ? 'Verified Public Record' : 'Unverified Draft'}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => openEditor(proj)}>
                {t('dashboard:admin.edit')}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Delete ${proj.title.en}`}
                onClick={async () => {
                  if (!adminToken) return;
                  try {
                    await adminApi.deleteProject(adminToken, proj.id);
                    toast.success('Project deleted');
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
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? t('dashboard:admin.edit') : t('dashboard:admin.createNew')}</DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="en">
            <TabsList className="mb-4">
              <TabsTrigger value="en">English (EN)</TabsTrigger>
              <TabsTrigger value="rw">Kinyarwanda (RW)</TabsTrigger>
            </TabsList>
            <TabsContent value="en" className="space-y-3">
              <Label>Title (EN)</Label>
              <Input aria-label="Title (EN)" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} />
              <Label>Summary (EN)</Label>
              <Textarea aria-label="Summary (EN)" rows={3} value={summaryEn} onChange={(e) => setSummaryEn(e.target.value)} />
            </TabsContent>
            <TabsContent value="rw" className="space-y-3">
              <Label>Izina (RW)</Label>
              <Input aria-label="Title (RW)" value={titleRw} onChange={(e) => setTitleRw(e.target.value)} />
              <Label>Incamake (RW)</Label>
              <Textarea aria-label="Summary (RW)" rows={3} value={summaryRw} onChange={(e) => setSummaryRw(e.target.value)} />
            </TabsContent>
          </Tabs>
          <CloudinaryImageInput
            token={adminToken}
            value={imageUrl}
            onChange={setImageUrl}
            onUploadingChange={setImageUploading}
            label={t('dashboard:admin.imageUpload.project')}
          />
          <div className="flex items-center justify-between pt-3">
            <Select value={status} onValueChange={(v) => setStatus(v as ProjectStatus)}>
              <SelectTrigger aria-label="Status" className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="planned">Planned</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Switch checked={verified} onCheckedChange={setVerified} id="proj-ver" />
              <Label htmlFor="proj-ver">Verified</Label>
            </div>
            <Button onClick={handleSave} disabled={imageUploading}>{t('common:save')}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AdminNewsManager() {
  const { t } = useTranslation(['dashboard', 'common']);
  const { adminToken } = useAuth();
  const { data, refetch } = useAdminOverview();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<NewsArticle | null>(null);
  const [titleEn, setTitleEn] = useState('');
  const [titleRw, setTitleRw] = useState('');
  const [excerptEn, setExcerptEn] = useState('');
  const [excerptRw, setExcerptRw] = useState('');
  const [bodyEn, setBodyEn] = useState('');
  const [bodyRw, setBodyRw] = useState('');
  const [category, setCategory] = useState<NewsCategory>('announcement');
  const [status, setStatus] = useState<ArticleStatus>('published');
  const [imageUrl, setImageUrl] = useState('');
  const [imageUploading, setImageUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const openEditor = (item?: NewsArticle) => {
    setEditing(item || null);
    setTitleEn(item?.title.en || '');
    setTitleRw(item?.title.rw || '');
    setExcerptEn(item?.excerpt.en || '');
    setExcerptRw(item?.excerpt.rw || '');
    setBodyEn(item?.body.en || '');
    setBodyRw(item?.body.rw || '');
    setCategory(item?.category || 'announcement');
    setStatus(item?.status || 'published');
    setImageUrl(item?.imageUrl || '');
    setOpen(true);
  };

  const handleSave = async () => {
    if (saving || imageUploading) return;
    if (!adminToken) {
      toast.error(t('common:errorLoading'));
      return;
    }
    if (!titleEn.trim()) {
      toast.error(t('dashboard:admin.englishTitleRequired'));
      return;
    }
    const payload = {
      title: { en: titleEn, rw: titleRw },
      excerpt: { en: excerptEn, rw: excerptRw },
      body: { en: bodyEn, rw: bodyRw },
      imageUrl,
      imageCaption: { en: titleEn, rw: titleRw || titleEn },
      category,
      status,
    };
    setSaving(true);
    try {
      if (editing) await adminApi.updateNews(adminToken, editing.id, payload);
      else await adminApi.createNews(adminToken, payload);
      toast.success(
        editing ? t('dashboard:admin.articleUpdated') : t('dashboard:admin.articleCreated')
      );
      setOpen(false);
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-[#0B100D]">
          {t('dashboard:admin.nav.news')}
        </h1>
        <Button onClick={() => openEditor()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t('dashboard:admin.createNew')}</span>
        </Button>
      </div>

      <div className="rounded-lg border border-[#DDE7E0] bg-white divide-y divide-[#EFF4F0]">
        {(data?.news || []).map((n) => {
          const comp = computeTranslationCompleteness([
            { key: 'title', value: n.title },
            { key: 'body', value: n.body },
          ]);
          return (
            <div key={n.id} className="p-5 flex items-center justify-between gap-4">
              <div>
                <div className="font-display font-bold text-[#0B100D]">{n.title.en}</div>
                <div className="text-xs text-[#4B5A52] mt-1 flex flex-wrap gap-2">
                  <span>{n.category}</span>
                  <span>·</span>
                  <span>{n.status}</span>
                  <span>·</span>
                  <BilingualIndicator enOk={comp.enComplete} rwOk={comp.rwComplete} />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => openEditor(n)}>
                  {t('dashboard:admin.edit')}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Delete ${n.title.en}`}
                  onClick={async () => {
                    if (!adminToken) return;
                    try {
                      await adminApi.deleteNews(adminToken, n.id);
                      toast.success('Article deleted');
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
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? t('dashboard:admin.edit') : t('dashboard:admin.createNew')}</DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="en">
            <TabsList className="mb-4">
              <TabsTrigger value="en">English (EN)</TabsTrigger>
              <TabsTrigger value="rw">Kinyarwanda (RW)</TabsTrigger>
            </TabsList>
            <TabsContent value="en" className="space-y-3">
              <Label>Headline (EN)</Label>
              <Input aria-label="Title (EN)" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} />
              <Label>Excerpt (EN)</Label>
              <Textarea aria-label="Excerpt (EN)" rows={2} value={excerptEn} onChange={(e) => setExcerptEn(e.target.value)} />
              <Label>Body (EN)</Label>
              <Textarea aria-label="Body (EN)" rows={4} value={bodyEn} onChange={(e) => setBodyEn(e.target.value)} />
            </TabsContent>
            <TabsContent value="rw" className="space-y-3">
              <Label>Umutwe w'Inkuru (RW)</Label>
              <Input aria-label="Title (RW)" value={titleRw} onChange={(e) => setTitleRw(e.target.value)} />
              <Label>Incamake (RW)</Label>
              <Textarea aria-label="Excerpt (RW)" rows={2} value={excerptRw} onChange={(e) => setExcerptRw(e.target.value)} />
              <Label>Inkuru Yose (RW)</Label>
              <Textarea aria-label="Body (RW)" rows={4} value={bodyRw} onChange={(e) => setBodyRw(e.target.value)} />
            </TabsContent>
          </Tabs>
          <CloudinaryImageInput
            token={adminToken}
            value={imageUrl}
            onChange={setImageUrl}
            onUploadingChange={setImageUploading}
            label={t('dashboard:admin.imageUpload.article')}
          />
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
            <Select value={category} onValueChange={(v) => setCategory(v as NewsCategory)}>
              <SelectTrigger aria-label="Category" className="w-44"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="announcement">Announcement</SelectItem>
                <SelectItem value="program-update">Program Update</SelectItem>
                <SelectItem value="community">Community</SelectItem>
                <SelectItem value="leadership">Leadership</SelectItem>
                <SelectItem value="opportunity-alert">Opportunity Alert</SelectItem>
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={(v) => setStatus(v as ArticleStatus)}>
              <SelectTrigger aria-label="Status" className="w-36"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleSave} disabled={saving || imageUploading}>
              {saving ? t('dashboard:admin.saving') : t('common:save')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AdminOpportunitiesManager() {
  const { t } = useTranslation(['dashboard', 'common']);
  const { adminToken } = useAuth();
  const { data, refetch } = useAdminOverview();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Opportunity | null>(null);
  const [titleEn, setTitleEn] = useState('');
  const [titleRw, setTitleRw] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [summaryRw, setSummaryRw] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionRw, setDescriptionRw] = useState('');
  const [organization, setOrganization] = useState('Youth Ever Taskforce Foundation');
  const [location, setLocation] = useState('Nyakaliro, Rwanda');
  const [deadline, setDeadline] = useState('');
  const [requirementsEn, setRequirementsEn] = useState('');
  const [requirementsRw, setRequirementsRw] = useState('');
  const [applicationUrl, setApplicationUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageUploading, setImageUploading] = useState(false);
  const [internalApply, setInternalApply] = useState(true);
  const [category, setCategory] = useState<OpportunityCategory>('training');
  const [status, setStatus] = useState<Opportunity['status']>('open');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const openEditor = (opp?: Opportunity) => {
    setEditing(opp || null);
    setTitleEn(opp?.title.en || '');
    setTitleRw(opp?.title.rw || '');
    setSummaryEn(opp?.summary.en || '');
    setSummaryRw(opp?.summary.rw || '');
    setDescriptionEn(opp?.description.en || '');
    setDescriptionRw(opp?.description.rw || '');
    setOrganization(opp?.organization || 'Youth Ever Taskforce Foundation');
    setLocation(opp?.location || 'Nyakaliro, Rwanda');
    setDeadline(opp?.deadline || '');
    setRequirementsEn(opp?.requirements.en.join('\n') || '');
    setRequirementsRw(opp?.requirements.rw.join('\n') || '');
    setApplicationUrl(opp?.applicationUrl || '');
    setImageUrl(opp?.imageUrl || '');
    setInternalApply(opp?.internalApply ?? true);
    setCategory(opp?.category || 'training');
    setStatus(opp?.status || 'open');
    setOpen(true);
  };

  const handleSave = async () => {
    if (!adminToken || imageUploading) return;
    if (!titleEn.trim()) {
      toast.error('Please enter an English opportunity title.');
      return;
    }

    setSaving(true);
    const payload = {
      title: { en: titleEn.trim(), rw: titleRw.trim() },
      summary: { en: summaryEn.trim(), rw: summaryRw.trim() },
      description: { en: descriptionEn.trim(), rw: descriptionRw.trim() },
      organization: organization.trim(),
      location: location.trim(),
      deadline,
      requirements: {
        en: requirementsEn.split(/\r?\n/).map((item) => item.trim()).filter(Boolean),
        rw: requirementsRw.split(/\r?\n/).map((item) => item.trim()).filter(Boolean),
      },
      applicationUrl: applicationUrl.trim() || undefined,
      imageUrl,
      internalApply,
      category,
      status,
    };
    try {
      if (editing) await adminApi.updateOpportunity(adminToken, editing.id, payload);
      else await adminApi.createOpportunity(adminToken, payload);
      await refetch();
      toast.success(editing ? 'Opportunity updated' : 'Opportunity created');
      setOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-[#0B100D]">
          {t('dashboard:admin.nav.opportunities')}
        </h1>
        <Button onClick={() => openEditor()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t('dashboard:admin.createNew')}</span>
        </Button>
      </div>
      <div className="rounded-lg border border-[#DDE7E0] bg-white divide-y divide-[#EFF4F0]">
        {(data?.opportunities || []).map((o) => (
          <div key={o.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="font-display font-bold text-[#0B100D]">{o.title.en}</div>
              <div className="text-xs text-[#4B5A52] mt-1">
                {o.category} · {o.organization} · {o.deadline}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  o.status === 'open'
                    ? 'bg-green-100 text-green-800'
                    : o.status === 'closed'
                      ? 'bg-[#EFF4F0] text-[#4B5A52]'
                      : 'bg-[#E8F6ED] text-[#15803D]'
                }`}
              >
                {o.status}
              </span>
              <Button variant="outline" size="sm" onClick={() => openEditor(o)}>
                {t('dashboard:admin.edit')}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Delete ${o.title.en}`}
                disabled={deletingId === o.id}
                onClick={async () => {
                  if (!adminToken) return;
                  if (!window.confirm(`Delete "${o.title.en}"? This cannot be undone.`)) return;
                  setDeletingId(o.id);
                  try {
                    await adminApi.deleteOpportunity(adminToken, o.id);
                    await refetch();
                    toast.success('Opportunity deleted');
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
                  } finally {
                    setDeletingId(null);
                  }
                }}
              >
                <Trash2 className="h-4 w-4 text-red-700" />
              </Button>
            </div>
          </div>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? t('dashboard:admin.edit') : t('dashboard:admin.createNew')}</DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="en">
            <TabsList className="mb-4">
              <TabsTrigger value="en">English (EN)</TabsTrigger>
              <TabsTrigger value="rw">Kinyarwanda (RW)</TabsTrigger>
            </TabsList>
            <TabsContent value="en" className="space-y-3">
              <Label>Title (EN)</Label>
              <Input aria-label="Title (EN)" required value={titleEn} onChange={(e) => setTitleEn(e.target.value)} />
              <Label>Summary (EN)</Label>
              <Textarea aria-label="Summary (EN)" rows={3} value={summaryEn} onChange={(e) => setSummaryEn(e.target.value)} />
              <Label>Description (EN)</Label>
              <Textarea aria-label="Description (EN)" rows={5} value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} />
              <Label>Requirements (EN, one per line)</Label>
              <Textarea aria-label="Requirements (EN)" rows={3} value={requirementsEn} onChange={(e) => setRequirementsEn(e.target.value)} />
            </TabsContent>
            <TabsContent value="rw" className="space-y-3">
              <Label>Izina (RW)</Label>
              <Input aria-label="Title (RW)" value={titleRw} onChange={(e) => setTitleRw(e.target.value)} />
              <Label>Incamake (RW)</Label>
              <Textarea aria-label="Summary (RW)" rows={3} value={summaryRw} onChange={(e) => setSummaryRw(e.target.value)} />
              <Label>Ubusobanuro (RW)</Label>
              <Textarea aria-label="Description (RW)" rows={5} value={descriptionRw} onChange={(e) => setDescriptionRw(e.target.value)} />
              <Label>Ibisabwa (RW, kimwe kuri buri murongo)</Label>
              <Textarea aria-label="Requirements (RW)" rows={3} value={requirementsRw} onChange={(e) => setRequirementsRw(e.target.value)} />
            </TabsContent>
          </Tabs>
          <CloudinaryImageInput
            token={adminToken}
            value={imageUrl}
            onChange={setImageUrl}
            onUploadingChange={setImageUploading}
            label={t('dashboard:admin.imageUpload.opportunity')}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <Input aria-label="Organization" value={organization} onChange={(e) => setOrganization(e.target.value)} placeholder="Organization" />
            <Input aria-label="Location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" />
            <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} aria-label="Application deadline" />
            <Input
              aria-label="External application URL"
              type="url"
              value={applicationUrl}
              onChange={(e) => setApplicationUrl(e.target.value)}
              placeholder="External application URL (optional)"
            />
            <Select value={category} onValueChange={(v) => setCategory(v as OpportunityCategory)}>
              <SelectTrigger aria-label="Category"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="employment">Employment</SelectItem>
                <SelectItem value="internship">Internship</SelectItem>
                <SelectItem value="scholarship">Scholarship</SelectItem>
                <SelectItem value="mentorship">Mentorship</SelectItem>
                <SelectItem value="entrepreneurship">Entrepreneurship</SelectItem>
                <SelectItem value="training">Training</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <Switch checked={internalApply} onCheckedChange={setInternalApply} id="opportunity-internal-apply" />
            <Label htmlFor="opportunity-internal-apply">Allow applications through the member portal</Label>
          </div>
          <div className="flex items-center justify-between gap-3 pt-3">
            <Select value={status} onValueChange={(v) => setStatus(v as Opportunity['status'])}>
              <SelectTrigger aria-label="Status" className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleSave} disabled={saving || imageUploading}>
              {saving ? t('common:submitting') : status === 'draft' ? 'Save draft' : status === 'open' ? 'Publish opportunity' : 'Save changes'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
