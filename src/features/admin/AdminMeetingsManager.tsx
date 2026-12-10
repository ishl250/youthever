import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Download, FileSpreadsheet, Trash2 } from 'lucide-react';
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
import { useAuth } from '@/src/app/authContext';
import { useAdminOverview } from '@/src/hooks/useFoundationData';
import { adminApi } from '@/src/services/api';
import { ListPaginationBar } from '@/src/components/forms/FormPaginationControls';
import { paginateItems } from '@/src/utils/formPagination';
import type { AttendanceRecord, Meeting } from '@/src/types/foundation';

const EDUCATION_OPTION_KEYS = new Set([
  'primary',
  'lower_secondary',
  'upper_secondary',
  'technical_vocational',
  'university',
  'other',
]);

async function loadLogoDataUrl(): Promise<string | null> {
  try {
    const svgResponse = await fetch('/yetf-logo.svg');
    const svg = await svgResponse.blob();
    const url = URL.createObjectURL(svg);
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const item = new Image();
      item.onload = () => resolve(item);
      item.onerror = reject;
      item.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const context = canvas.getContext('2d');
    if (!context) return null;
    context.drawImage(image, 0, 0, 32, 32);
    URL.revokeObjectURL(url);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

export function AdminMeetingsManager() {
  const { t } = useTranslation(['dashboard', 'forms']);
  const { adminToken } = useAuth();
  const { data, refetch } = useAdminOverview();
  const [title, setTitle] = useState('');
  const [meetingDate, setMeetingDate] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [selectedMeeting, setSelectedMeeting] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [attendancePage, setAttendancePage] = useState(1);

  useEffect(() => {
    if (data?.meetings.length && !meetingDate) {
      setMeetingDate(new Date().toISOString().slice(0, 10));
    }
  }, [data?.meetings.length, meetingDate]);

  useEffect(() => {
    setAttendancePage(1);
  }, [selectedMeeting, fromDate, toDate]);

  const selectedMeetingRecord = (data?.meetings || []).find(
    (meeting) => meeting.id === selectedMeeting
  );
  const reportMeetingLabel =
    selectedMeeting === 'all'
      ? t('dashboard:admin.attendanceReport.allMeetings')
      : selectedMeetingRecord
        ? `${selectedMeetingRecord.title} (${selectedMeetingRecord.meetingDate})`
        : selectedMeeting;
  const reportMeetingFileName = selectedMeeting === 'all' ? 'all-meetings' : `meeting-${selectedMeeting}`;

  const filteredAttendance = useMemo(() => {
    return (data?.attendance || []).filter((record) => {
      if (selectedMeeting !== 'all' && record.meetingId !== selectedMeeting) return false;
      if (fromDate && record.meetingDate < fromDate) return false;
      if (toDate && record.meetingDate > toDate) return false;
      return true;
    });
  }, [data?.attendance, selectedMeeting, fromDate, toDate]);
  const pagedAttendance = paginateItems(filteredAttendance, attendancePage, 10);

  const employmentLabel = (status: AttendanceRecord['employmentStatus']) => {
    const key =
      status === 'not-employed'
        ? 'notEmployed'
        : status === 'self-employed'
          ? 'selfEmployed'
          : status;
    return t(`forms:attendance.employmentOptions.${key}`);
  };

  const educationLabel = (education: string) =>
    EDUCATION_OPTION_KEYS.has(education)
      ? t(`forms:attendance.educationOptions.${education}`)
      : education;

  const exportRows = () =>
    filteredAttendance.map((record) => ({
      [t('dashboard:admin.attendanceReport.id')]: record.id,
      [t('forms:attendance.fullName')]: record.fullName,
      [t('forms:attendance.phone')]: record.phone,
      [t('forms:attendance.village')]: record.village,
      [t('forms:attendance.education')]: educationLabel(record.education),
      [t('forms:attendance.employmentStatus')]: employmentLabel(record.employmentStatus),
      [t('dashboard:admin.attendanceReport.date')]: record.meetingDate,
      [t('forms:attendance.meeting')]: record.meetingTitle,
    }));

  const createMeeting = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!adminToken || !title.trim() || !meetingDate || !location.trim()) {
      toast.error('Provide a title, date, and location');
      return;
    }
    setSubmitting(true);
    try {
      await adminApi.createMeeting(adminToken, {
        title: title.trim(),
        meetingDate,
        location: location.trim(),
        description: description.trim(),
        status: 'scheduled',
      });
      setTitle('');
      setLocation('');
      setDescription('');
      toast.success('Meeting created');
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not create meeting');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteMeeting = async (id: string) => {
    if (!adminToken) return;
    try {
      await adminApi.deleteMeeting(adminToken, id);
      if (selectedMeeting === id) setSelectedMeeting('all');
      toast.success('Meeting and its attendance records deleted');
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not delete meeting');
    }
  };

  const updateMeetingStatus = async (id: string, status: Meeting['status']) => {
    if (!adminToken) return;
    try {
      await adminApi.updateMeeting(adminToken, id, { status });
      toast.success('Meeting status updated');
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update meeting');
    }
  };

  const deleteAttendance = async (id: string) => {
    if (!adminToken) return;
    try {
      await adminApi.deleteAttendance(adminToken, id);
      toast.success('Attendance record deleted');
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not delete record');
    }
  };

  const exportExcel = async () => {
    if (!filteredAttendance.length) {
      toast.error(t('dashboard:admin.attendanceReport.noRecordsMatch'));
      return;
    }
    const XLSX = await import('xlsx');
    const sheet = XLSX.utils.json_to_sheet(exportRows());
    sheet['!cols'] = [
      { wch: 22 },
      { wch: 30 },
      { wch: 20 },
      { wch: 26 },
      { wch: 32 },
      { wch: 24 },
      { wch: 16 },
      { wch: 36 },
    ];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, 'Attendance');
    const dateRange = `${fromDate || 'all'}-${toDate || 'all'}`;
    XLSX.writeFile(workbook, `YETF-attendance-${reportMeetingFileName}-${dateRange}.xlsx`);
    toast.success('Excel report downloaded');
  };

  const exportPdf = async () => {
    if (!filteredAttendance.length) {
      toast.error(t('dashboard:admin.attendanceReport.noRecordsMatch'));
      return;
    }
    const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
      import('jspdf'),
      import('jspdf-autotable'),
    ]);
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a3' });
    const logo = await loadLogoDataUrl();
    if (logo) pdf.addImage(logo, 'PNG', 14, 8, 16, 16);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor('#174B3A');
    pdf.setFontSize(18);
    pdf.text('Youth Ever Taskforce Foundation', 34, 15);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text(t('dashboard:admin.attendanceReport.title'), 34, 22);
    pdf.text(
      t('dashboard:admin.attendanceReport.meetingFilter', { meeting: reportMeetingLabel }),
      34,
      29
    );
    pdf.text(
      t('dashboard:admin.attendanceReport.dateFilter', {
        from: fromDate || t('dashboard:admin.attendanceReport.any'),
        to: toDate || t('dashboard:admin.attendanceReport.any'),
      }),
      34,
      36
    );
    pdf.text(
      t('dashboard:admin.attendanceReport.totalAttendees', {
        count: filteredAttendance.length,
      }),
      34,
      43
    );

    autoTable(pdf, {
      startY: 49,
      head: [[
        t('dashboard:admin.attendanceReport.id'),
        t('forms:attendance.fullName'),
        t('forms:attendance.phone'),
        t('forms:attendance.village'),
        t('forms:attendance.education'),
        t('forms:attendance.employmentStatus'),
        t('dashboard:admin.attendanceReport.date'),
        t('forms:attendance.meeting'),
      ]],
      body: filteredAttendance.map((record) => [
        record.id,
        record.fullName,
        record.phone,
        record.village,
        educationLabel(record.education),
        employmentLabel(record.employmentStatus),
        record.meetingDate,
        record.meetingTitle,
      ]),
      styles: { fontSize: 11, cellPadding: 3, overflow: 'linebreak', minCellHeight: 11 },
      headStyles: { fillColor: [23, 75, 58], textColor: [255, 255, 255], fontSize: 11 },
      alternateRowStyles: { fillColor: [236, 243, 238] },
      columnStyles: {
        0: { cellWidth: 26 },
        1: { cellWidth: 48 },
        2: { cellWidth: 34 },
        3: { cellWidth: 38 },
        4: { cellWidth: 50 },
        5: { cellWidth: 46 },
        6: { cellWidth: 24 },
        7: { cellWidth: 44 },
      },
      margin: { left: 12, right: 12 },
      didDrawPage: (data) => {
        pdf.setFontSize(10);
        pdf.setTextColor(77, 91, 86);
        pdf.text(
          t('dashboard:admin.attendanceReport.pageFooter', { page: data.pageNumber }),
          12,
          pdf.internal.pageSize.getHeight() - 8
        );
      },
    });
    pdf.save(
      `YETF-attendance-${reportMeetingFileName}-${fromDate || 'all'}-${toDate || 'all'}.pdf`
    );
    toast.success('PDF report downloaded');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B100D]">
            {t('dashboard:admin.nav.meetings')}
          </h1>
          <p className="mt-1 text-sm text-[#4B5A52]">
            {t('dashboard:admin.attendanceReport.managerDescription')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => void exportPdf()}>
            <Download className="h-4 w-4" /> Export PDF
          </Button>
          <Button type="button" variant="outline" onClick={() => void exportExcel()}>
            <FileSpreadsheet className="h-4 w-4" /> Export Excel
          </Button>
        </div>
      </div>

      <form onSubmit={createMeeting} className="rounded-lg border border-[#DDE7E0] bg-white p-5 grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-4 space-y-1.5">
          <Label htmlFor="meeting-title">Meeting title *</Label>
          <Input id="meeting-title" value={title} onChange={(event) => setTitle(event.target.value)} />
        </div>
        <div className="md:col-span-2 space-y-1.5">
          <Label htmlFor="meeting-date">Date *</Label>
          <Input id="meeting-date" type="date" value={meetingDate} onChange={(event) => setMeetingDate(event.target.value)} />
        </div>
        <div className="md:col-span-3 space-y-1.5">
          <Label htmlFor="meeting-location">Location *</Label>
          <Input id="meeting-location" value={location} onChange={(event) => setLocation(event.target.value)} />
        </div>
        <div className="md:col-span-3 space-y-1.5">
          <Label htmlFor="meeting-description">Description</Label>
          <Input id="meeting-description" value={description} onChange={(event) => setDescription(event.target.value)} />
        </div>
        <div className="md:col-span-12">
          <Button type="submit" variant="accent" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create meeting'}
          </Button>
        </div>
      </form>

      <div className="rounded-lg border border-[#DDE7E0] bg-white p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="attendance-meeting-filter">Meeting</Label>
            <Select value={selectedMeeting} onValueChange={setSelectedMeeting}>
              <SelectTrigger id="attendance-meeting-filter"><SelectValue placeholder="All meetings" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All meetings</SelectItem>
                {(data?.meetings || []).map((meeting) => (
                  <SelectItem key={meeting.id} value={meeting.id}>
                    {meeting.title} — {meeting.meetingDate}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="from-date">From date</Label>
            <Input id="from-date" type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="to-date">To date</Label>
            <Input id="to-date" type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} />
          </div>
          <div className="flex items-end">
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => {
                setSelectedMeeting('all');
                setFromDate('');
                setToDate('');
              }}
            >
              Clear filters
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(data?.meetings || []).map((meeting) => (
            <div key={meeting.id} className="rounded-lg border border-[#DDE7E0] px-3 py-3 text-base">
              <div className="font-bold text-[#0B100D]">{meeting.title}</div>
              <div className="mt-0.5 text-[#4B5A52]">{meeting.meetingDate} · {meeting.location}</div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Select
                  value={meeting.status}
                  onValueChange={(value) => void updateMeetingStatus(meeting.id, value as Meeting['status'])}
                >
                  <SelectTrigger aria-label={`Status for ${meeting.title}`} className="h-7 w-[120px] text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-red-700 hover:underline"
                  onClick={() => void deleteMeeting(meeting.id)}
                >
                  <Trash2 className="h-3 w-3" /> Delete meeting
                </button>
              </div>
            </div>
          ))}
        </div>

        <div>
          <h2 className="font-display text-lg font-bold text-[#0B100D]">
            {t('dashboard:admin.attendanceReport.attendanceCount', {
              count: filteredAttendance.length,
            })}
          </h2>
          <div className="mt-3 grid gap-3 md:hidden">
            {pagedAttendance.items.map((record) => (
              <article
                key={record.id}
                className="rounded-xl border border-[#DDE7E0] bg-[#F6F8F5] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-base font-semibold text-[#4B5A52]">
                      {t('dashboard:admin.attendanceReport.id')}
                    </p>
                    <p className="mt-1 break-words font-mono text-lg font-bold text-[#174B3A]">
                      {record.id}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete ${record.fullName}`}
                    className="shrink-0 rounded-md p-2 text-red-700 hover:bg-red-50 hover:text-red-900"
                    onClick={() => void deleteAttendance(record.id)}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
                <dl className="mt-4 grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-base font-semibold text-[#4B5A52]">
                      {t('forms:attendance.meeting')}
                    </dt>
                    <dd className="mt-1 break-words text-base leading-relaxed text-[#0B100D]">
                      {record.meetingTitle}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-base font-semibold text-[#4B5A52]">
                      {t('dashboard:admin.attendanceReport.date')}
                    </dt>
                    <dd className="mt-1 break-words text-base leading-relaxed text-[#0B100D]">
                      {record.meetingDate}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-base font-semibold text-[#4B5A52]">
                      {t('forms:attendance.fullName')}
                    </dt>
                    <dd className="mt-1 break-words text-base leading-relaxed text-[#0B100D]">
                      {record.fullName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-base font-semibold text-[#4B5A52]">
                      {t('forms:attendance.village')}
                    </dt>
                    <dd className="mt-1 break-words text-base leading-relaxed text-[#0B100D]">
                      {record.village}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-base font-semibold text-[#4B5A52]">
                      {t('forms:attendance.phone')}
                    </dt>
                    <dd className="mt-1 break-words text-base leading-relaxed text-[#0B100D]">
                      {record.phone}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-base font-semibold text-[#4B5A52]">
                      {t('forms:attendance.education')}
                    </dt>
                    <dd className="mt-1 break-words text-base leading-relaxed text-[#0B100D]">
                      {educationLabel(record.education)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-base font-semibold text-[#4B5A52]">
                      {t('forms:attendance.employmentStatus')}
                    </dt>
                    <dd className="mt-1 break-words text-base leading-relaxed text-[#0B100D]">
                      {employmentLabel(record.employmentStatus)}
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
            {!filteredAttendance.length && (
              <p className="py-8 text-center text-base text-[#4B5A52]">
                {t('dashboard:admin.attendanceReport.noRecordsMatch')}
              </p>
            )}
          </div>
          <div className="mt-3 hidden overflow-x-auto md:block">
            <table
              aria-label={t('dashboard:admin.attendanceReport.title')}
              className="w-full min-w-[1200px] text-left text-base"
            >
              <thead>
                <tr className="border-b border-[#DDE7E0] text-[#4B5A52]">
                  {[
                    t('dashboard:admin.attendanceReport.id'),
                    t('forms:attendance.fullName'),
                    t('forms:attendance.phone'),
                    t('forms:attendance.village'),
                    t('forms:attendance.education'),
                    t('forms:attendance.employmentStatus'),
                    t('dashboard:admin.attendanceReport.date'),
                    t('forms:attendance.meeting'),
                    t('dashboard:admin.attendanceReport.actions'),
                  ].map((header) => (
                    <th key={header} scope="col" className="whitespace-normal px-4 py-4 font-semibold">{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pagedAttendance.items.map((record) => (
                  <tr key={record.id} className="border-b border-[#EFF4F0] align-top">
                    <td className="whitespace-nowrap px-4 py-4 font-mono font-bold text-[#174B3A]">{record.id}</td>
                    <td className="px-4 py-4 font-semibold">{record.fullName}</td>
                    <td className="whitespace-nowrap px-4 py-4">{record.phone}</td>
                    <td className="px-4 py-4">{record.village}</td>
                    <td className="px-4 py-4">{educationLabel(record.education)}</td>
                    <td className="px-4 py-4">{employmentLabel(record.employmentStatus)}</td>
                    <td className="whitespace-nowrap px-4 py-4">{record.meetingDate}</td>
                    <td className="px-4 py-4">{record.meetingTitle}</td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        aria-label={`Delete ${record.fullName}`}
                        className="text-red-700 hover:text-red-900"
                        onClick={() => void deleteAttendance(record.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {!filteredAttendance.length && (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-base text-[#4B5A52]">
                      {t('dashboard:admin.attendanceReport.noRecordsMatch')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <ListPaginationBar {...pagedAttendance} onPageChange={setAttendancePage} />
        </div>
      </div>
    </div>
  );
}
