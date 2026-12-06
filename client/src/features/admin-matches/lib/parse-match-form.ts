import { parseCourtLocation, type CourtLocation } from '@/features/games/lib/court-location';
import type { MatchRound, MatchStage } from '@/features/games/types';
import { readText } from '@/lib/forms/form-data';
import type { MatchFormValues } from '../types';
import { KNOCKOUT_ROUNDS } from './match-form-options';
import { toScheduledAt } from './match-schedule';

export interface CreateMatchPayload {
  stage: MatchStage;
  scheduledAt: string;
  teamAId: string;
  teamBId: string;
  location?: CourtLocation;
  groupId?: string;
  round?: MatchRound;
}

export interface UpdateMatchPayload {
  scheduledAt?: string;
  location?: CourtLocation | null;
  teamAId?: string;
  teamBId?: string;
}

export function parseStage(value: string): MatchStage {
  return value === 'KNOCKOUT' ? 'KNOCKOUT' : 'GROUP';
}

function parseRound(value: string): MatchRound | '' {
  return KNOCKOUT_ROUNDS.find((round) => round === value) ?? '';
}

export function parseMatchForm(formData: FormData): MatchFormValues {
  return {
    stage: parseStage(readText(formData, 'stage')),
    groupId: readText(formData, 'groupId'),
    round: parseRound(readText(formData, 'round')),
    teamAId: readText(formData, 'teamAId'),
    teamBId: readText(formData, 'teamBId'),
    date: readText(formData, 'date'),
    time: readText(formData, 'time'),
    location: parseCourtLocation(readText(formData, 'location')) ?? '',
  };
}

export function toCreateMatchPayload(values: MatchFormValues): CreateMatchPayload {
  const location = parseCourtLocation(values.location);
  const payload: CreateMatchPayload = {
    stage: values.stage,
    scheduledAt: toScheduledAt(values.date, values.time),
    teamAId: values.teamAId,
    teamBId: values.teamBId,
    ...(location && { location }),
  };
  return values.stage === 'GROUP'
    ? { ...payload, groupId: values.groupId }
    : { ...payload, round: values.round || undefined };
}

function changedSchedule(values: MatchFormValues, initial: MatchFormValues): UpdateMatchPayload {
  const scheduledAt = toScheduledAt(values.date, values.time);
  const changed = scheduledAt !== toScheduledAt(initial.date, initial.time);
  return changed ? { scheduledAt } : {};
}

function changedLocation(values: MatchFormValues, initial: MatchFormValues): UpdateMatchPayload {
  const changed = values.location !== initial.location;
  return changed ? { location: parseCourtLocation(values.location) } : {};
}

function changedTeams(values: MatchFormValues, initial: MatchFormValues): UpdateMatchPayload {
  return {
    ...(values.teamAId !== initial.teamAId && { teamAId: values.teamAId }),
    ...(values.teamBId !== initial.teamBId && { teamBId: values.teamBId }),
  };
}

export function toUpdateMatchPayload(
  values: MatchFormValues,
  initial: MatchFormValues,
  canChangeTeams: boolean,
): UpdateMatchPayload {
  return {
    ...changedSchedule(values, initial),
    ...changedLocation(values, initial),
    ...(canChangeTeams && changedTeams(values, initial)),
  };
}
