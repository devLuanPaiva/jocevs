import { Gender } from '../../category/enums/gender.enum';
import { COURT_LOCATION_LABELS, type CourtLocation } from '../../match/enums/court-location.enum';
import { MatchRound } from '../../match/enums/match.enums';
import { MATCH_TIME_ZONE } from '../../match/repository/match-search.repository';
import { SubEventType } from '../../sub-event/enums/sub-event-type.enum';

const LOCALE = 'pt-BR';
const NOT_INFORMED = 'A definir';
const HYPHENATED_AGE_PREFIX = /\bsub-(?=\d)/gi;

export const MODALITY_LABELS: Partial<Record<SubEventType, string>> = {
  [SubEventType.JOCEV_FUTSAL]: 'Futsal',
  [SubEventType.JOCEV_HANDBALL]: 'Handebol',
};

const GENDER_LABELS: Record<Gender, string> = {
  [Gender.MALE]: 'Masculino',
  [Gender.FEMALE]: 'Feminino',
};

const ROUND_LABELS: Record<MatchRound, string> = {
  [MatchRound.ROUND_OF_32]: '16 avos de final',
  [MatchRound.ROUND_OF_16]: 'Oitavas de final',
  [MatchRound.QUARTER_FINAL]: 'Quartas de final',
  [MatchRound.SEMI_FINAL]: 'Semifinal',
  [MatchRound.THIRD_PLACE]: 'Disputa de 3º lugar',
  [MatchRound.FINAL]: 'Final',
};

const dayFormat = new Intl.DateTimeFormat(LOCALE, {
  timeZone: MATCH_TIME_ZONE,
  weekday: 'long',
  day: '2-digit',
  month: 'long',
  year: 'numeric',
});

const dayKeyFormat = new Intl.DateTimeFormat('en-CA', { timeZone: MATCH_TIME_ZONE });

const timeFormat = new Intl.DateTimeFormat(LOCALE, {
  timeZone: MATCH_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
});

const shortDateFormat = new Intl.DateTimeFormat(LOCALE, {
  timeZone: MATCH_TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function categoryLabel(category: { name: string; gender: Gender }): string {
  const gender = GENDER_LABELS[category.gender];
  const name = category.name.replace(HYPHENATED_AGE_PREFIX, (prefix) => `${prefix.slice(0, -1)} `);
  return name.toLowerCase().includes(gender.toLowerCase()) ? name : `${name} ${gender}`;
}

export function stageLabel(round: MatchRound | null, groupName: string | undefined): string {
  if (round) {
    return ROUND_LABELS[round];
  }
  return groupName ? `Grupo ${groupName}` : 'Fase de grupos';
}

export function locationLabel(location: CourtLocation | null): string {
  return location ? COURT_LOCATION_LABELS[location] : NOT_INFORMED;
}

export function dayKey(date: Date): string {
  return dayKeyFormat.format(date);
}

export function dayLabel(date: Date): string {
  return capitalize(dayFormat.format(date));
}

export function timeLabel(date: Date): string {
  return timeFormat.format(date);
}

export function issuedAtLabel(date: Date): string {
  return `${shortDateFormat.format(date)} às ${timeFormat.format(date)}`;
}
