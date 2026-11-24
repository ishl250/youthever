import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, ClipboardCheck } from 'lucide-react';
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
  meetingId: '',
  meetingDate: '',
  fullName: '',
  age: '',
  village: '',
  phone: '',
  education: '',
  employmentStatus: '' as '' | 'employed' | 'not-employed' | 'self-employed' | 'student',
};

export function AttendancePage() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);

  useEffect(() => {
    publicApi
      .getMeetings()
      .then((res) => setMeetings(res.meetings))
      .catch((err) => toast.error(err instanceof Error ? err.message : 'Could not load meetings'));
  }, []);

  const update = (field: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const filteredMeetings = form.meetingDate
    ? meetings.filter((meeting) => meeting.meetingDate === form.meetingDate)
    : [];

  const updateMeetingDate = (meetingDate: string) => {
    const matches = meetings.filter((meeting) => meeting.meetingDate === meetingDate);
    setForm((current) => ({
      ...current,
      meetingDate,
      meetingId: matches.length === 1 ? matches[0].id : '',
    }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (
      (!form.meetingId && filteredMeetings.length !== 1) ||
      !form.fullName.trim() ||
      !form.age ||
      !form.village.trim() ||
      !form.phone.trim() ||
      !form.education.trim() ||
      !form.employmentStatus
    ) {
      toast.error('Please complete all required fields');
      return;
    }

    setSubmitting(true);
    try {
      const record = await publicApi.submitAttendance({
        meetingId: form.meetingId,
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

  return (
    <main className="min-h-[70vh] bg-[#F7F8F4] py-12 lg:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-[#174B3A] hover:text-[#D97716]">
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <div className="mt-6 rounded-2xl border border-[#D8E2DC] bg-white p-6 sm:p-8 shadow-sm">
          <div className="mb-7 flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#174B3A] text-white">
              <ClipboardCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#D97716]">Meeting attendance</p>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#222C29]">
                Register your attendance
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#4D5B56]">
                Choose the meeting date and enter your information. A unique YETF ID will be created for you.
              </p>
            </div>
          </div>

          {createdId && (
            <div className="mb-6 rounded-xl border border-[#BFD6C7] bg-[#ECF3EE] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#4D5B56]">Your attendance ID</p>
              <p className="mt-1 font-mono text-lg font-bold text-[#174B3A]">{createdId}</p>
            </div>
          )}

          <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2 space-y-1.5">
              <Label htmlFor="fullName">Full name *</Label>
              <Input id="fullName" value={form.fullName} onChange={(e) => update('fullName', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="age">Age *</Label>
              <Input id="age" type="number" min="5" max="120" value={form.age} onChange={(e) => update('age', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="village">Village *</Label>
              <Input id="village" value={form.village} onChange={(e) => update('village', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone number *</Label>
              <Input id="phone" type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="education">Education *</Label>
              <Input
                id="education"
                placeholder="EC, HEG, ACC or other education level"
                value={form.education}
                onChange={(e) => update('education', e.target.value)}
              />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label>Employment status *</Label>
              <Select value={form.employmentStatus} onValueChange={(value) => update('employmentStatus', value)}>
                <SelectTrigger><SelectValue placeholder="Select employment status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="employed">Employed</SelectItem>
                  <SelectItem value="not-employed">Not employed</SelectItem>
                  <SelectItem value="self-employed">Self-employed</SelectItem>
                  <SelectItem value="student">Student</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label htmlFor="meetingDate">Meeting date *</Label>
              <Input
                id="meetingDate"
                type="date"
                value={form.meetingDate}
                onChange={(e) => updateMeetingDate(e.target.value)}
              />
            </div>
            {filteredMeetings.length > 1 && (
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="meeting">Meeting *</Label>
                <Select value={form.meetingId} onValueChange={(value) => update('meetingId', value)}>
                  <SelectTrigger id="meeting"><SelectValue placeholder="Select the meeting" /></SelectTrigger>
                  <SelectContent>
                    {filteredMeetings.map((meeting) => (
                      <SelectItem key={meeting.id} value={meeting.id}>
                        {meeting.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="sm:col-span-2">
              <Button type="submit" variant="accent" size="lg" className="w-full rounded-xl" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit attendance'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
