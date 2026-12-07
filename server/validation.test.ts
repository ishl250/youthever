import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applicationSchema,
  attendanceMemberMatchSchema,
  memberRegisterSchema,
  pageCreateSchema,
} from './validation';

const applicant = {
  fullName: 'Aline Example',
  email: 'aline@example.rw',
  phone: '+250780000000',
  district: 'Gasabo',
  motivation: 'I want to contribute my experience to youth-led community work.',
  consentAccepted: true as const,
};

test('public applications validate details for each selected track', () => {
  const member = applicationSchema.safeParse({
    ...applicant,
    track: 'member',
    ageGroup: '19-24',
    educationLevel: 'university_graduate',
    schoolUniversity: 'University of Rwanda',
    fieldOfStudy: 'Public health',
    graduationYear: '2025',
    skills: 'Research, facilitation',
    achievementsSummary: 'Led a community health initiative.',
    careerGoal: 'Build accessible health programs.',
    supportNeeds: ['employment'],
  });
  const mentor = applicationSchema.safeParse({
    ...applicant,
    track: 'mentor',
    mentorExpertise: 'Public health',
    mentorExperience: 'Seven years supporting youth programs',
    mentorAvailability: 'Two hours each month',
  });
  const volunteer = applicationSchema.safeParse({
    ...applicant,
    track: 'volunteer',
    volunteerInterest: 'Support youth outreach events',
    volunteerAvailability: 'Weekends',
    skills: 'Facilitation',
  });
  const partner = applicationSchema.safeParse({
    ...applicant,
    track: 'partner',
    organization: 'Example Cooperative',
    representativeRole: 'Program coordinator',
    partnershipInterest: 'We can provide training and internship placements.',
  });

  assert.equal(member.success, true);
  assert.equal(mentor.success, true);
  assert.equal(volunteer.success, true);
  assert.equal(partner.success, true);
});

test('public applications reject missing track-specific information', () => {
  assert.equal(applicationSchema.safeParse({ ...applicant, track: 'mentor' }).success, false);
  assert.equal(applicationSchema.safeParse({ ...applicant, track: 'volunteer' }).success, false);
  assert.equal(applicationSchema.safeParse({ ...applicant, track: 'partner' }).success, false);
});

test('member registration preserves the selected account role', () => {
  const registration = {
    fullName: 'Aline Example',
    email: 'aline@example.rw',
    password: 'secure-password',
    phone: '+250780000000',
    district: 'Gasabo',
    sector: 'Remera',
    cell: 'Nyabisindu',
    consentAccepted: true,
  };

  assert.equal(memberRegisterSchema.parse(registration).role, 'member');
  assert.equal(memberRegisterSchema.parse({ ...registration, role: 'mentor' }).role, 'mentor');
});

test('attendance history lookup requires a meeting, full name, and phone number', () => {
  assert.equal(
    attendanceMemberMatchSchema.safeParse({
      meetingId: 'meeting-123',
      fullName: 'Aline Example',
      phone: '+250780000000',
    }).success,
    true
  );
  assert.equal(
    attendanceMemberMatchSchema.safeParse({
      meetingId: 'meeting-123',
      fullName: 'Aline Example',
      phone: '',
    }).success,
    false
  );
  assert.equal(
    attendanceMemberMatchSchema.safeParse({
      meetingId: 'meeting-123',
      fullName: 'A',
      phone: '+250780000000',
    }).success,
    false
  );
  assert.equal(
    attendanceMemberMatchSchema.safeParse({
      fullName: 'Aline Example',
      phone: '+250780000000',
    }).success,
    false
  );
});

test('page content accepts a managed slug and hero image URL', () => {
  const page = pageCreateSchema.safeParse({
    slug: 'home-hero',
    title: { en: 'Homepage headline', rw: 'Umutwe w\'urupapuro' },
    subtitle: { en: 'Supporting text', rw: 'Ibisobanuro' },
    imageUrl: 'https://images.example.org/hero.webp',
    status: 'published',
  });

  assert.equal(page.success, true);
});
