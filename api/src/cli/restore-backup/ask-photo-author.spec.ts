import type { Prompter } from '../prompt/prompter';
import { askPhotoAuthor } from './ask-photo-author';

function scriptedPrompter(answers: string[]): Prompter & { shown: string[] } {
  const remaining = [...answers];
  const shown: string[] = [];
  const next = (): Promise<string> => Promise.resolve(remaining.shift() ?? '');
  return { shown, ask: next, askSecret: next, show: (message) => shown.push(message) };
}

const findActiveUserId = (email: string): Promise<string | null> =>
  Promise.resolve(email === 'admin@example.com' ? 'admin-id' : null);

describe('askPhotoAuthor', () => {
  it('asks again until the e-mail belongs to an active user, ignoring case and spaces', async () => {
    const prompter = scriptedPrompter(['ghost@example.com', ' Admin@Example.com ']);

    await expect(askPhotoAuthor(prompter, findActiveUserId)).resolves.toBe('admin-id');
    expect(prompter.shown).toHaveLength(1);
  });

  it('skips the photos when the answer is blank', async () => {
    await expect(askPhotoAuthor(scriptedPrompter(['  ']), findActiveUserId)).resolves.toBeNull();
  });
});
