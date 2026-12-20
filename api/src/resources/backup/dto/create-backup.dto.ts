import { IsEnum, IsUUID } from 'class-validator';
import { VALIDATION_MESSAGES } from '../../../common/validation/validation-messages';
import { BackupEntity } from '../enums/backup-entity.enum';

export class CreateBackupDto {
  @IsUUID('4', { message: VALIDATION_MESSAGES.editionId })
  public editionId!: string;

  @IsEnum(BackupEntity, { message: VALIDATION_MESSAGES.backupEntity })
  public entity!: BackupEntity;
}
