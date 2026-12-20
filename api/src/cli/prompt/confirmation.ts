const AFFIRMATIVE_ANSWERS = ['s', 'sim', 'y', 'yes'];

export function isAffirmative(answer: string): boolean {
  return AFFIRMATIVE_ANSWERS.includes(answer.trim().toLowerCase());
}
