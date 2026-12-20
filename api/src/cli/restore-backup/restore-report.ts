import type { BackupSnapshot } from '../../resources/backup/dto/backup-snapshot.dto';
import { BackupEntity } from '../../resources/backup/enums/backup-entity.enum';
import type { RestorePlan } from '../../resources/backup/rules/restore-records.rule';

const ENTITY_LABELS: Record<BackupEntity, string> = {
  [BackupEntity.SUB_EVENTS]: 'Modalidades e eventos',
  [BackupEntity.CATEGORIES]: 'Categorias',
  [BackupEntity.TEAMS]: 'Times',
  [BackupEntity.GROUPS]: 'Grupos',
  [BackupEntity.MATCHES]: 'Partidas',
  [BackupEntity.GALLERIES]: 'Fotos das galerias',
};

const RESTORED_LABELS: Record<keyof RestorePlan, string> = {
  subEvents: ENTITY_LABELS[BackupEntity.SUB_EVENTS],
  categories: ENTITY_LABELS[BackupEntity.CATEGORIES],
  groups: ENTITY_LABELS[BackupEntity.GROUPS],
  teams: ENTITY_LABELS[BackupEntity.TEAMS],
  matches: ENTITY_LABELS[BackupEntity.MATCHES],
  qualifiedTeams: 'Classificados confirmados',
  photos: ENTITY_LABELS[BackupEntity.GALLERIES],
};

function countOf(snapshot: BackupSnapshot, entity: BackupEntity): number {
  const lists: Record<BackupEntity, unknown[]> = {
    [BackupEntity.SUB_EVENTS]: snapshot.subEvents,
    [BackupEntity.CATEGORIES]: snapshot.categories,
    [BackupEntity.TEAMS]: snapshot.teams,
    [BackupEntity.GROUPS]: snapshot.groups,
    [BackupEntity.MATCHES]: snapshot.matches,
    [BackupEntity.GALLERIES]: snapshot.photos,
  };
  return lists[entity].length;
}

function describeEntity(snapshot: BackupSnapshot, entity: BackupEntity): string {
  const found = snapshot.missing.includes(entity)
    ? 'sem backup'
    : String(countOf(snapshot, entity));
  return `  ${ENTITY_LABELS[entity]}: ${found}`;
}

export function describeSnapshot(snapshot: BackupSnapshot): string {
  const lines = Object.values(BackupEntity).map((entity) => describeEntity(snapshot, entity));
  return ['', 'Backup encontrado no S3:', ...lines, ''].join('\n');
}

export function describeRestore(plan: RestorePlan): string {
  const lines = (Object.keys(RESTORED_LABELS) as (keyof RestorePlan)[]).map(
    (key) => `  ${RESTORED_LABELS[key]}: ${plan[key].length}`,
  );
  return ['', 'Restauração concluída:', ...lines].join('\n');
}
