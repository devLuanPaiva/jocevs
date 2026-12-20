import type { Prompter } from '../prompt/prompter';

export type FindActiveUserId = (email: string) => Promise<string | null>;

const QUESTION =
  'E-mail do usuário que ficará como autor das fotos (em branco para não restaurar as fotos): ';

export async function askPhotoAuthor(
  prompter: Prompter,
  findActiveUserId: FindActiveUserId,
): Promise<string | null> {
  for (;;) {
    const email = (await prompter.ask(QUESTION)).trim().toLowerCase();
    if (email === '') {
      return null;
    }
    const userId = await findActiveUserId(email);
    if (userId) {
      return userId;
    }
    prompter.show('Nenhum usuário ativo com este e-mail. Crie um com npm run create:admin.');
  }
}
