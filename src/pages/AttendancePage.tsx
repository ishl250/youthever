import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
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
import { publicApi } from '@/src/services/api';
import type { Meeting } from '@/src/types/foundation';

const initialForm = {
  fullName: '',
  age: '',
  village: '',
  phone: '',
  education: '',
  employmentStatus: '' as '' | 'employed' | 'not-employed' | 'self-employed' | 'student',
};

function formatMeetingDate(value: string) {
  return new Date(value).toLocaleDateString('en-RW', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function AttendancePage() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [selectedMeetingId, setSelectedMeetingId] = useState('');
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);

  useEffect(() => {
    publicApi
      .getMeetings()
      .then((res) => {
        setMeetings(res.meetings);
        const firstOpen = res.meetings.find((meeting) => meeting.status === 'scheduled');
        if (firstOpen) setSelectedMeetingId(firstOpen.id);
      })
      .catch((err) => toast.error(err instanceof Error ? err.message : 'Could not load meetings'));
  }, []);

  const selectedMeeting = useMemo(
    () => meetings.find((meeting) => meeting.id === selectedMeetingId),
    [meetings, selectedMeetingId]
  );

  const update = (field: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (
      !selectedMeeting ||
      !form.fullName.trim() ||
      !form.age ||
      !form.village.trim() ||
      !form.phone.trim() ||
      !form.education.trim() ||
      !form.employmentStatus
    ) {
      toast.error('Choose a meeting and complete all required fields');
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
        education: form.education.trim(),
        employmentStatus: form.employmentStatus,
      });
      setCreatedId(record.id);
      setForm(initialForm);
      toast.success(`Attendance submitted. Your ID is ${record.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not submit attendance');
    } finally {
      setSubmitting(false);
    }
  };

  const copyId = async () => {
    if (!createdId) return;
    try {
      await navigator.clipboard.writeText(createdId);
      toast.success('Attendance ID copied');
    } catch {
      toast.error('Could not copy the ID');
    }
  };

  return (
    <main className="min-h-[70vh] bg-[#F7F8F4] py-10 lg:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#174B3A] hover:text-[#D97716]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
          <section className="rounded-2xl border border-[#D8E2DC] bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-7 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#174B3A] text-white">
                <ClipboardCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#D97716]">
                  Meeting attendance
                </p>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-[#222C29] sm:text-3xl">
                  Register your attendance
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[#4D5B56]">
                  Select the meeting you attended, then enter your details. A unique YETF attendance ID
                  will be generated for you.
                </p>
              </div>
            </div>

            {createdId && (
              <div className="mb-6 rounded-xl border border-[#BFD6C7] bg-[#ECF3EE] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#4D5B56]">
                      Attendance confirmed
                    </p>
                    <p className="mt-1 font-mono text-lg font-bold text-[#174B3A]">{createdId}</p>
                    <p className="mt-1 text-xs text-[#4D5B56]">
                      Keep this ID for follow-up, verification, or future opportunities.
                    </p>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => void copyId()}>
                    <Copy className="h-4 w-4" />
                    Copy
                  </Button>
                </div>
              </div>
            )}

            <form onSubmit={submit} className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="fullName">Full name *</Label>
                <Input
                  id="fullName"
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(event) => update('fullName', event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="age">Age *</Label>
                <Input
                  id="age"
                  type="number"
                  min="5"
                  max="120"
                  inputMode="numeric"
                  value={form.age}
                  onChange={(event) => update('age', event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="village">Village *</Label>
                <Input
                  id="village"
                  value={form.village}
                  onChange={(event) => update('village', event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone number *</Label>
                <Input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+250 7XX XXX XXX"
                  value={form.phone}
                  onChange={(event) => update('phone', event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="education">Education *</Label>
                <Input
                  id="education"
                  placeholder="HEG, MEG, EC, ACC, or other level"
                  value={form.education}
                  onChange={(event) => update('education', event.target.value)}
                />
                <p className="text-[11px] text-[#4D5B56]">
                  Enter HEG or MEG directly if that is your education level.
                </p>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Employment status *</Label>
                <Select
                  value={form.employmentStatus}
                  onValueChange={(value) => update('employmentStatus', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select employment status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employed">Employed</SelectItem>
                    <SelectItem value="not-employed">Not employed</SelectItem>
                    <SelectItem value="self-employed">Self-employed</SelectItem>
                    <SelectItem value="student">Student</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Button
                  type="submit"
                  variant="accent"
                  size="lg"
                  className="w-full rounded-xl"
                  disabled={submitting || !selectedMeeting}
                >
                  {submitting ? 'Submitting...' : 'Submit attendance'}
                </Button>
                {!selectedMeeting && (
                  <p className="mt-2 text-center text-xs font-medium text-[#B45309]">
                    Select a meeting from the list to continue.
                  </p>
                )}
              </div>
            </form>
          </section>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-[#D8E2DC] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#222C29]">Choose a meeting</h2>
                <span className="rounded-full bg-[#F7F8F4] px-2.5 py-1 text-xs font-semibold text-[#174B3A]">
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
                      onClick={() => setSelectedMeetingId(meeting.id)}
                      className={`w-full rounded-xl border p-3 text-left transition ${
                        active
                          ? 'border-[#174B3A] bg-[#ECF3EE] ring-1 ring-[#174B3A]'
                          : 'border-[#D8E2DC] bg-white hover:border-[#174B3A]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-[#222C29]">{meeting.title}</span>
                        {active && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#174B3A]" />}
                      </div>
                      <span className="mt-2 flex items-center gap-1.5 text-xs text-[#4D5B56]">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatMeetingDate(meeting.meetingDate)}
                      </span>
                      <span className="mt-1 flex items-center gap-1.5 text-xs text-[#4D5B56]">
                        <MapPin className="h-3.5 w-3.5" />
                        {meeting.location}
                      </span>
                    </button>
                  );
                })}
                {meetings.length === 0 && (
                  <p className="rounded-lg bg-[#F7F8F4] p-4 text-sm text-[#4D5B56]">
                    No meetings are currently listed. Please check back later or contact the foundation.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#D8E2DC] bg-[#174B3A] p-5 text-white">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Users className="h-4 w-4" />
                Your attendance summary
              </div>
              <p className="mt-3 text-xs uppercase tracking-[0.12em] text-white/60">Meeting</p>
              <p className="mt-1 text-sm font-semibold">
                {selectedMeeting?.title || 'No meeting selected'}
              </p>
              {selectedMeeting && (
                <p className="mt-1 text-xs text-white/70">
                  {formatMeetingDate(selectedMeeting.meetingDate)} · {selectedMeeting.location}
                </p>
              )}
              <div className="mt-4 border-t border-white/15 pt-3 text-xs text-white/70">
                Your details are used for attendance records, follow-up, and foundation opportunities.
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
