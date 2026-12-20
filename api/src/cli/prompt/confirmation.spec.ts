import { isAffirmative } from './confirmation';

describe('isAffirmative', () => {
  it.each(['s', 'S', 'sim', ' Sim ', 'y', 'yes'])('confirms with "%s"', (answer) => {
    expect(isAffirmative(answer)).toBe(true);
  });

  it.each(['', 'n', 'não', 'talvez'])('does not confirm with "%s"', (answer) => {
    expect(isAffirmative(answer)).toBe(false);
  });
});
