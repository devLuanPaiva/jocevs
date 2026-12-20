import type { BackupSnapshot } from '../../resources/backup/dto/backup-snapshot.dto';
import { BackupEntity } from '../../resources/backup/enums/backup-entity.enum';
import { describeSnapshot } from './restore-report';

describe('describeSnapshot', () => {
  it('tells how much of each entity was found and which ones were never backed up', () => {
    const snapshot = {
      subEvents: [{}, {}],
      categories: [{}],
      teams: [],
      groups: [],
      matches: [],
      photos: [],
      missing: [BackupEntity.TEAMS, BackupEntity.MATCHES, BackupEntity.GALLERIES],
    } as unknown as BackupSnapshot;

    expect(describeSnapshot(snapshot)).toBe(
      [
        '',
        'Backup encontrado no S3:',
        '  Modalidades e eventos: 2',
        '  Categorias: 1',
        '  Times: sem backup',
        '  Grupos: 0',
        '  Partidas: sem backup',
        '  Fotos das galerias: sem backup',
        '',
      ].join('\n'),
    );
  });
});
