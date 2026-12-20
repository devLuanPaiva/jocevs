import { Body, Controller, Get, Post } from '@nestjs/common';
import { RequirePermission } from '../../auth/decorators/decorators';
import { Permission } from '../../role/enums/permission.enum';
import type { BackupResultDto, BackupStatusDto } from '../dto/backup-response.dto';
import { CreateBackupDto } from '../dto/create-backup.dto';
import { BackupService } from '../services/backup.service';

@Controller('backups')
export class BackupController {
  public constructor(private readonly backupService: BackupService) {}

  @Get()
  @RequirePermission(Permission.BACKUP_MANAGE)
  public list(): Promise<BackupStatusDto[]> {
    return this.backupService.listStatus();
  }

  @Post()
  @RequirePermission(Permission.BACKUP_MANAGE)
  public create(@Body() input: CreateBackupDto): Promise<BackupResultDto> {
    return this.backupService.create(input);
  }
}
