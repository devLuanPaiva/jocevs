import type { INestApplicationContext } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import type { BackupSnapshot } from '../../resources/backup/dto/backup-snapshot.dto';
import { BackupRestoreService } from '../../resources/backup/services/backup-restore.service';
import { UserRepository } from '../../resources/user/repository/user.repository';
import { isAffirmative } from '../prompt/confirmation';
import { PromptCancelledError, type Prompter } from '../prompt/prompter';
import { TerminalPrompter } from '../prompt/terminal-prompter';
import { askPhotoAuthor } from './ask-photo-author';
import { describeRestore, describeSnapshot } from './restore-report';

const CANCELLED_EXIT_CODE = 130;
const CONFIRMATION =
  'Gravar estes dados no banco? Registros com o mesmo id serão atualizados. [s/N] ';

async function choosePhotoAuthor(
  app: INestApplicationContext,
  prompter: Prompter,
  snapshot: BackupSnapshot,
): Promise<string | null> {
  if (snapshot.photos.length === 0) {
    return null;
  }
  const users = app.get(UserRepository, { strict: false });
  return askPhotoAuthor(
    prompter,
    async (email) => (await users.findActiveByEmail(email))?.id ?? null,
  );
}

async function restoreBackup(app: INestApplicationContext, prompter: Prompter): Promise<void> {
  const service = app.get(BackupRestoreService, { strict: false });
  prompter.show('Lendo o backup no S3...');
  const snapshot = await service.read();
  prompter.show(describeSnapshot(snapshot));
  const uploadedById = await choosePhotoAuthor(app, prompter, snapshot);
  if (!isAffirmative(await prompter.ask(CONFIRMATION))) {
    prompter.show('Nada foi alterado.');
    return;
  }
  prompter.show(describeRestore(await service.restore(snapshot, uploadedById)));
}

async function main(): Promise<void> {
  const prompter = new TerminalPrompter();
  prompter.show('Conectando ao banco de dados...');
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['warn', 'error'] });
  try {
    await restoreBackup(app, prompter);
  } finally {
    prompter.close();
    await app.close();
  }
}

main().catch((error: unknown) => {
  if (error instanceof PromptCancelledError) {
    process.stdout.write('\nOperação cancelada. Nada foi alterado.\n');
    process.exit(CANCELLED_EXIT_CODE);
  }
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
