import type { Category } from '../../category/entities/category.entity';
import type { Photo } from '../../gallery/entities/photo.entity';
import type { MatchGroup } from '../../match-group/entities/match-group.entity';
import type { MatchResponseDto } from '../../match/dto/match-response.dto';
import type { Match } from '../../match/entities/match.entity';
import type { QualifiedTeam } from '../../qualification/entities/qualified-team.entity';
import type { SubEvent } from '../../sub-event/entities/sub-event.entity';
import type { Team } from '../../team/entities/team.entity';
import type { BackupSnapshot } from '../dto/backup-snapshot.dto';
import type { GroupBackupDto } from '../dto/group-backup.dto';
import { translateId, type IdMap } from './restore-ids.rule';

export interface RestoreContext {
  editionId: string;
  subEventIds: IdMap;
  categoryIds: IdMap;
  uploadedById: string | null;
}

export interface RestorePlan {
  subEvents: SubEvent[];
  categories: Category[];
  groups: MatchGroup[];
  teams: Team[];
  matches: Match[];
  qualifiedTeams: QualifiedTeam[];
  photos: Photo[];
}

function toQualifiedTeams(groups: GroupBackupDto[]): QualifiedTeam[] {
  return groups.flatMap((group) =>
    group.rows.flatMap((row) =>
      row.qualifiedPosition === null
        ? []
        : [{ groupId: group.id, teamId: row.teamId, position: row.qualifiedPosition }],
    ),
  );
}

type MatchIdentity = Pick<
  Match,
  'id' | 'slug' | 'stage' | 'groupId' | 'round' | 'bracketPosition' | 'teamAId' | 'teamBId'
>;

type MatchOutcome = Pick<
  Match,
  'resultType' | 'scoreA' | 'scoreB' | 'penaltiesA' | 'penaltiesB' | 'winnerId'
>;

function toMatchIdentity(match: MatchResponseDto): MatchIdentity {
  const { id, slug, stage, groupId, round, bracketPosition, teamAId, teamBId } = match;
  return { id, slug, stage, groupId, round, bracketPosition, teamAId, teamBId };
}

function toMatchOutcome(match: MatchResponseDto): MatchOutcome {
  const { resultType, scoreA, scoreB, penaltiesA, penaltiesB, winnerId } = match;
  return { resultType, scoreA, scoreB, penaltiesA, penaltiesB, winnerId };
}

type BestPlayerColumns = Pick<Match, 'bestPlayerName' | 'bestPlayerPhotoKey' | 'bestPlayerTeamId'>;

function toBestPlayerColumns({ bestPlayer }: MatchResponseDto): BestPlayerColumns {
  if (bestPlayer === null) {
    return { bestPlayerName: null, bestPlayerPhotoKey: null, bestPlayerTeamId: null };
  }
  return {
    bestPlayerName: bestPlayer.name,
    bestPlayerPhotoKey: bestPlayer.photoKey,
    bestPlayerTeamId: bestPlayer.teamId,
  };
}

function toDateOrNull(value: string | null): Date | null {
  return value === null ? null : new Date(value);
}

function toMatch(match: MatchResponseDto, context: RestoreContext): Match {
  return {
    ...toMatchIdentity(match),
    ...toMatchOutcome(match),
    categoryId: translateId(context.categoryIds, match.categoryId),
    scheduledAt: new Date(match.scheduledAt),
    location: match.location,
    status: match.status,
    finalizedById: null,
    finalizedAt: toDateOrNull(match.finalizedAt),
    ...toBestPlayerColumns(match),
  };
}

function toPhotos(snapshot: BackupSnapshot, context: RestoreContext): Photo[] {
  const { uploadedById } = context;
  if (uploadedById === null) {
    return [];
  }
  return snapshot.photos.map((photo) => ({
    id: photo.id,
    subEventId: translateId(context.subEventIds, photo.subEventId),
    storageKey: photo.photoKey,
    sortOrder: photo.sortOrder,
    uploadedById,
    createdAt: new Date(photo.createdAt),
  }));
}

function toChampionship(
  snapshot: BackupSnapshot,
  context: RestoreContext,
): Pick<RestorePlan, 'groups' | 'teams'> {
  const categoryOf = (categoryId: string): string => translateId(context.categoryIds, categoryId);
  return {
    groups: snapshot.groups.map(({ id, categoryId, name }) => ({
      id,
      categoryId: categoryOf(categoryId),
      name,
    })),
    teams: snapshot.teams.map((team) => ({ ...team, categoryId: categoryOf(team.categoryId) })),
  };
}

export function buildRestorePlan(snapshot: BackupSnapshot, context: RestoreContext): RestorePlan {
  return {
    subEvents: snapshot.subEvents.map((subEvent) => ({
      ...subEvent,
      id: translateId(context.subEventIds, subEvent.id),
      editionId: context.editionId,
    })),
    categories: snapshot.categories.map((category) => ({
      ...category,
      id: translateId(context.categoryIds, category.id),
      subEventId: translateId(context.subEventIds, category.subEventId),
    })),
    ...toChampionship(snapshot, context),
    matches: snapshot.matches.map((match) => toMatch(match, context)),
    qualifiedTeams: toQualifiedTeams(snapshot.groups),
    photos: toPhotos(snapshot, context),
  };
}
