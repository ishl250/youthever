import type { InvolvementTrack, MemberCategory } from '../types/foundation';

export function clampStep(step: number, totalSteps: number): number {
  if (totalSteps <= 1) return 0;
  return Math.max(0, Math.min(Math.floor(step), totalSteps - 1));
}

export function getStepProgressPercent(step: number, totalSteps: number): number {
  if (totalSteps <= 0) return 0;
  const clamped = clampStep(step, totalSteps);
  return Math.round(((clamped + 1) / totalSteps) * 100);
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  totalPages: number;
  totalItems: number;
  hasPrev: boolean;
  hasNext: boolean;
  startIndex: number;
  endIndex: number;
}

export function paginateItems<T>(
  allItems: readonly T[],
  requestedPage: number,
  pageSize: number
): PaginatedResult<T> {
  const safeSize = Math.max(1, Math.floor(pageSize));
  const totalItems = allItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const page = Math.max(1, Math.min(Math.floor(requestedPage), totalPages));
  const startIndex = (page - 1) * safeSize;
  const items = allItems.slice(startIndex, startIndex + safeSize);

  return {
    items,
    page,
    totalPages,
    totalItems,
    hasPrev: page > 1,
    hasNext: page < totalPages,
    startIndex: totalItems === 0 ? 0 : startIndex + 1,
    endIndex: startIndex + items.length,
  };
}

export function getDefaultCategoryForTrack(track: InvolvementTrack): MemberCategory {
  switch (track) {
    case 'mentor':
      return 'honorary_founder';
    case 'partner':
      return 'partner_sponsor';
    case 'volunteer':
    case 'member':
    default:
      return 'active_member';
  }
}

export const MEMBERSHIP_STEP_FIELDS = [
  ['fullName', 'email', 'phone', 'district', 'ageGroup', 'track', 'memberCategory'],
  ['educationLevel', 'schoolUniversity', 'fieldOfStudy', 'graduationYear', 'skills'],
  ['achievementsSummary', 'careerGoal', 'primaryPillar', 'supportNeeds', 'motivation'],
  ['intellectualPropertyNote', 'consentAccepted'],
] as const;

export const MEMBER_REGISTER_STEP_FIELDS = [
  ['fullName', 'email', 'password', 'phone', 'district'],
  ['schoolUniversity', 'fieldOfStudy', 'graduationYear', 'careerGoal', 'headline', 'consentAccepted'],
] as const;

export const CONTACT_STEP_FIELDS = [
  ['inquiryType'],
  ['fullName', 'email', 'phone', 'organization'],
  ['subject', 'message'],
] as const;
