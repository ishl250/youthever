import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/src/app/authContext';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  MapPin,
  Users,
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/src/components/ui/select';
import { memberApi, publicApi } from '@/src/services/api';
import type { Meeting } from '@/src/types/foundation';

const initialForm = {
  fullName: '',
  age: '',
  village: '',
  phone: '',
  education: '',
  otherEducation: '',
  employmentStatus: '' as '' | 'employed' | 'not-employed' | 'self-employed' | 'student',
};

const EDUCATION_OPTIONS = [
  'primary',
  'lower_secondary',
  'upper_secondary',
  'technical_vocational',
  'university',
  'other',
] as const;

function formatMeetingDate(value: string, language: string) {
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString(language === 'rw' ? 'rw-RW' : 'en-RW', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function AttendancePage() {
  const { t, i18n } = useTranslation(['forms', 'dashboard', 'common', 'navigation']);
  const { memberToken, memberProfile, memberRestoring } = useAuth();
  useDocumentMeta({
    title: t('attendance.title'),
    description: t('attendance.description'),
  });
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [selectedMeetingId, setSelectedMeetingId] = useState('');
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [attendanceMode, setAttendanceMode] = useState<'new' | 'existing'>('new');
  const [confirmedMeetingId, setConfirmedMeetingId] = useState<string | null>(null);
  const [attendanceLookup, setAttendanceLookup] = useState<
    'idle' | 'checking' | 'previous' | 'new' | 'already-registered' | 'error'
  >('idle');
  const autofilledFor = useRef<string | null>(null);

  useEffect(() => {
    publicApi
      .getMeetings()
      .then((res) => {
        if (!Array.isArray(res.meetings)) {
          throw new Error(t('attendance.loadFailed'));
        }
        setMeetings(res.meetings);
        const firstOpen = res.meetings.find((meeting) => meeting.status === 'scheduled');
        if (firstOpen) setSelectedMeetingId(firstOpen.id);
      })
      .catch((err) => toast.error(err instanceof Error ? err.message : t('attendance.loadFailed')));
  }, [t]);

  const selectedMeeting = useMemo(
    () => meetings.find((meeting) => meeting.id === selectedMeetingId),
    [meetings, selectedMeetingId]
  );

  useEffect(() => {
    if (attendanceMode !== 'new') {
      setAttendanceLookup('idle');
      return;
    }

    const fullName = form.fullName.trim();
    const phone = form.phone.trim();
    const phoneDigits = phone.replace(/\D/g, '');
    const lookupKey = `${selectedMeetingId}|${fullName.toLowerCase().replace(/\s+/g, ' ')}|${phoneDigits}`;

    if (autofilledFor.current && autofilledFor.current !== lookupKey) {
      autofilledFor.current = null;
      setForm((current) => ({
        ...current,
        age: '',
        village: '',
        education: '',
        otherEducation: '',
        employmentStatus: '',
      }));
    }

    if (!selectedMeetingId || fullName.length < 2 || phoneDigits.length < 8) {
      setAttendanceLookup('idle');
      return;
    }

    let active = true;
    setAttendanceLookup('checking');
    const timeout = window.setTimeout(() => {
      publicApi
        .matchAttendanceMember(selectedMeetingId, fullName, phone)
        .then(({ alreadyRegistered, previousAttendance }) => {
          if (!active) return;
          if (previousAttendance) {
            const educationLevel = EDUCATION_OPTIONS.find(
              (level) => level === previousAttendance.education
            );
            autofilledFor.current = lookupKey;
            setForm((current) => ({
              ...current,
              age: current.age || String(previousAttendance.age),
              village: current.village || previousAttendance.village,
              education: current.education || educationLevel || 'other',
              otherEducation:
                current.otherEducation ||
                (educationLevel ? '' : previousAttendance.education),
              employmentStatus: current.employmentStatus || previousAttendance.employmentStatus,
            }));
          }
          setAttendanceLookup(
            alreadyRegistered
              ? 'already-registered'
              : previousAttendance
                ? 'previous'
                : 'new'
          );
        })
        .catch(() => {
          if (active) setAttendanceLookup('error');
        });
    }, 350);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [attendanceMode, form.fullName, form.phone, selectedMeetingId]);

  const update = (field: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (
      !selectedMeeting ||
      attendanceLookup === 'checking' ||
      attendanceLookup === 'already-registered' ||
      !form.fullName.trim() ||
      !form.age ||
      !form.village.trim() ||
      !form.phone.trim() ||
      !form.education.trim() ||
      (form.education === 'other' && !form.otherEducation.trim()) ||
      !form.employmentStatus
    ) {
      toast.error(t('attendance.validationError'));
      return;
    }

    setSubmitting(true);
    try {
      const record = await publicApi.submitAttendance({
        meetingId: selectedMeeting.id,
        fullName: form.fullName.trim(),
        age: Number(form.age),
        village: form.village.trim(),
        phone: form.phone.trim(),
        education:
          form.education === 'other' ? form.otherEducation.trim() : form.education.trim(),
        employmentStatus: form.employmentStatus,
      });
      setCreatedId(record.id);
      setConfirmedMeetingId(selectedMeeting.id);
      setForm(initialForm);
      autofilledFor.current = null;
      toast.success(t('attendance.submitSuccess', { id: record.id }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('attendance.submitFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  const submitExistingAttendance = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedMeeting || !memberToken || !memberProfile) {
      toast.error(t('attendance.existingLoginRequired'));
      return;
    }

    setSubmitting(true);
    try {
      const { attendance } = await memberApi.confirmAttendance(memberToken, {
        meetingId: selectedMeeting.id,
      });
      setCreatedId(attendance.id);
      setConfirmedMeetingId(selectedMeeting.id);
      toast.success(t('attendance.submitSuccess', { id: attendance.id }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('attendance.submitFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  const copyId = async () => {
    if (!createdId) return;
    try {
      await navigator.clipboard.writeText(createdId);
      toast.success(t('attendance.copied'));
    } catch {
      toast.error(t('attendance.copyFailed'));
    }
  };

  return (
    <div className="min-h-[70vh] bg-[#F6F8F5] py-10 lg:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#174B3A] hover:text-[#15803D]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('navigation:home')}
        </Link>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
          <section className="rounded-2xl border border-[#DDE7E0] bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-7 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#174B3A] text-white">
                <ClipboardCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#15803D]">
                  {t('attendance.kicker')}
                </p>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0B100D] sm:text-3xl">
                  {t('attendance.title')}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5A52]">
                  {t('attendance.description')}
                </p>
              </div>
            </div>

            {createdId && (
              <div className="mb-6 rounded-xl border border-[#BFD6C7] bg-[#F1F6F2] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#4B5A52]">
                      {t('attendance.confirmed')}
                    </p>
                    <p className="mt-1 font-mono text-lg font-bold text-[#174B3A]">{createdId}</p>
                    <p className="mt-1 text-xs text-[#4B5A52]">
                      {t('attendance.keepId')}
                    </p>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => void copyId()}>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    {t('attendance.copy')}
                  </Button>
                </div>
              </div>
            )}

            <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                aria-pressed={attendanceMode === 'new'}
                onClick={() => setAttendanceMode('new')}
                className={`rounded-xl border p-4 text-left transition ${
                  attendanceMode === 'new'
                    ? 'border-[#174B3A] bg-[#F1F6F2] ring-1 ring-[#174B3A]'
                    : 'border-[#DDE7E0] bg-white hover:border-[#174B3A]'
                }`}
              >
                <span className="font-display text-sm font-bold text-[#174B3A]">
                  {t('dashboard:member.workspace.attendanceNewMode')}
                </span>
                <span className="mt-1 block text-xs leading-5 text-[#4B5A52]">
                  {t('dashboard:member.workspace.attendanceNewModeHint')}
                </span>
              </button>
              <button
                type="button"
                aria-pressed={attendanceMode === 'existing'}
                onClick={() => setAttendanceMode('existing')}
                className={`rounded-xl border p-4 text-left transition ${
                  attendanceMode === 'existing'
                    ? 'border-[#174B3A] bg-[#F1F6F2] ring-1 ring-[#174B3A]'
                    : 'border-[#DDE7E0] bg-white hover:border-[#174B3A]'
                }`}
              >
                <span className="font-display text-sm font-bold text-[#174B3A]">
                  {t('dashboard:member.workspace.attendanceReturningMode')}
                </span>
                <span className="mt-1 block text-xs leading-5 text-[#4B5A52]">
                  {t('dashboard:member.workspace.attendanceReturningModeHint')}
                </span>
              </button>
            </div>

            <form
              onSubmit={attendanceMode === 'new' ? submit : submitExistingAttendance}
              className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5"
            >
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="attendance-meeting">{t('attendance.meetingAndDate')} *</Label>
                <Select
                  value={selectedMeetingId}
                  onValueChange={setSelectedMeetingId}
                  disabled={meetings.length === 0}
                >
                  <SelectTrigger
                    id="attendance-meeting"
                    aria-label={t('attendance.meetingAndDate')}
                    aria-required="true"
                  >
                    <SelectValue
                      className="min-w-0 flex-1 truncate text-left"
                      placeholder={
                        meetings.length
                          ? t('attendance.selectMeeting')
                          : t('attendance.noMeetingsAvailable')
                      }
                    />
                  </SelectTrigger>
                  <SelectContent className="max-h-64">
                    {meetings.map((meeting) => (
                      <SelectItem key={meeting.id} value={meeting.id} className="whitespace-normal">
                        {meeting.title} · {formatMeetingDate(meeting.meetingDate, i18n.language)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs leading-relaxed text-[#4B5A52]">
                  {t('attendance.meetingHelp')}
                </p>
              </div>
              {attendanceMode === 'new' ? (
                <>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="fullName">{t('attendance.fullName')} *</Label>
                <Input
                  id="fullName"
                  autoComplete="name"
                  required
                  value={form.fullName}
                  onChange={(event) => update('fullName', event.target.value)}
                />
                <p className="text-xs text-[#4B5A52]" aria-live="polite">
                  {attendanceLookup === 'checking' && t('attendance.checkingHistory')}
                  {attendanceLookup === 'previous' && t('attendance.previousAttendanceFound')}
                  {attendanceLookup === 'new' && t('attendance.noPreviousAttendance')}
                  {attendanceLookup === 'already-registered' &&
                    t('attendance.alreadyRegisteredForMeeting')}
                  {attendanceLookup === 'error' && t('attendance.attendanceLookupFailed')}
                </p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="age">{t('attendance.age')} *</Label>
                <Input
                  id="age"
                  type="number"
                  min="5"
                  max="120"
                  inputMode="numeric"
                  required
                  value={form.age}
                  onChange={(event) => update('age', event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="village">{t('attendance.village')} *</Label>
                <Input
                  id="village"
                  autoComplete="address-level3"
                  required
                  value={form.village}
                  onChange={(event) => update('village', event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">{t('attendance.phone')} *</Label>
                <Input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+250 7XX XXX XXX"
                  required
                  value={form.phone}
                  onChange={(event) => update('phone', event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="education">{t('attendance.education')} *</Label>
                <Select value={form.education} onValueChange={(value) => update('education', value)}>
                  <SelectTrigger id="education" aria-required="true">
                    <SelectValue placeholder={t('attendance.educationPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {EDUCATION_OPTIONS.map((level) => (
                      <SelectItem key={level} value={level}>
                        {t(`attendance.educationOptions.${level}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.education === 'other' && (
                  <Input
                    aria-label={t('attendance.otherEducation')}
                    autoComplete="off"
                    placeholder={t('attendance.otherEducationPlaceholder')}
                    required
                    value={form.otherEducation}
                    onChange={(event) => update('otherEducation', event.target.value)}
                  />
                )}
                <p className="text-[11px] text-[#4B5A52]">
                  {t('attendance.educationHint')}
                </p>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="employment-status">{t('attendance.employmentStatus')} *</Label>
                <Select
                  value={form.employmentStatus}
                  onValueChange={(value) => update('employmentStatus', value)}
                >
                  <SelectTrigger id="employment-status" aria-required="true">
                    <SelectValue placeholder={t('attendance.employmentStatus')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employed">{t('attendance.employmentOptions.employed')}</SelectItem>
                    <SelectItem value="not-employed">{t('attendance.employmentOptions.notEmployed')}</SelectItem>
                    <SelectItem value="self-employed">{t('attendance.employmentOptions.selfEmployed')}</SelectItem>
                    <SelectItem value="student">{t('attendance.employmentOptions.student')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
                </>
              ) : (
                <div className="space-y-3 sm:col-span-2">
                  {memberRestoring ? (
                    <p className="text-sm text-[#4B5A52]">{t('common:loading')}</p>
                  ) : memberToken && memberProfile ? (
                    <>
                      <div className="space-y-1.5">
                        <Label htmlFor="existing-member-name">{t('attendance.fullName')}</Label>
                        <Input
                          id="existing-member-name"
                          value={memberProfile.fullName}
                          readOnly
                        />
                      </div>
                      <p className="text-sm leading-6 text-[#4B5A52]">
                        {t('attendance.existingProfileHelp')}
                      </p>
                    </>
                  ) : (
                    <div className="rounded-xl border border-[#DDE7E0] bg-[#F9FBF9] p-4">
                      <p className="text-sm leading-6 text-[#4B5A52]">
                        {t('attendance.existingLoginRequired')}
                      </p>
                      <Link
                        to="/member"
                        className="mt-2 inline-flex font-semibold text-[#174B3A] underline underline-offset-2"
                      >
                        {t('dashboard:member.signInTab')}
                      </Link>
                    </div>
                  )}
                </div>
              )}
              <div className="sm:col-span-2">
                <Button
                  type="submit"
                  variant="accent"
                  size="lg"
                  className="w-full rounded-xl"
                  disabled={
                    submitting ||
                    !selectedMeeting ||
                    (attendanceMode === 'existing' &&
                      (memberRestoring ||
                        !memberToken ||
                        !memberProfile ||
                        selectedMeetingId === confirmedMeetingId)) ||
                    (attendanceMode === 'new' &&
                      (attendanceLookup === 'checking' ||
                        attendanceLookup === 'already-registered'))
                  }
                >
                  {submitting
                    ? t('attendance.submitting')
                    : attendanceMode === 'new'
                      ? t('attendance.submit')
                      : t('dashboard:member.workspace.attendanceConfirmButton')}
                </Button>
                {!selectedMeeting && (
                  <p className="mt-2 text-center text-xs font-medium text-[#B45309]">
                    {t('attendance.selectMeetingToContinue')}
                  </p>
                )}
              </div>
            </form>
          </section>

          <aside aria-label={t('attendance.summary')} className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-[#DDE7E0] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#0B100D]">
                  {t('attendance.chooseMeeting')}
                </h2>
                <span className="rounded-full bg-[#F6F8F5] px-2.5 py-1 text-xs font-semibold text-[#174B3A]">
                  {meetings.length}
                </span>
              </div>
              <div className="mt-3 space-y-2">
                {meetings.map((meeting) => {
                  const active = meeting.id === selectedMeetingId;
                  return (
                    <button
                      key={meeting.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedMeetingId(meeting.id)}
                      className={`w-full rounded-xl border p-3 text-left transition ${
                        active
                          ? 'border-[#174B3A] bg-[#F1F6F2] ring-1 ring-[#174B3A]'
                          : 'border-[#DDE7E0] bg-white hover:border-[#174B3A]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-[#0B100D]">{meeting.title}</span>
                        {active && (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-[#174B3A]"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <span className="mt-2 flex items-center gap-1.5 text-xs text-[#4B5A52]">
                        <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatMeetingDate(meeting.meetingDate, i18n.language)}
                      </span>
                      <span className="mt-1 flex items-center gap-1.5 text-xs text-[#4B5A52]">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {meeting.location}
                      </span>
                    </button>
                  );
                })}
                {meetings.length === 0 && (
                  <p className="rounded-lg bg-[#F6F8F5] p-4 text-sm text-[#4B5A52]">
                    {t('attendance.noMeetings')}
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#DDE7E0] bg-[#174B3A] p-5 text-white">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Users className="h-4 w-4" aria-hidden="true" />
                {t('attendance.summary')}
              </div>
              <p className="mt-3 text-xs uppercase tracking-[0.12em] text-white/60">
                {t('attendance.meeting')}
              </p>
              <p className="mt-1 text-sm font-semibold">
                {selectedMeeting?.title || t('attendance.noMeetingSelected')}
              </p>
              {selectedMeeting && (
                <p className="mt-1 text-xs text-white/70">
                  {formatMeetingDate(selectedMeeting.meetingDate, i18n.language)} · {selectedMeeting.location}
                </p>
              )}
              <div className="mt-4 border-t border-white/15 pt-3 text-xs text-white/70">
                {t('attendance.privacyNote')}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
