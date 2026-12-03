import { describe, expect, it } from 'vitest';
import type { ImportTeamOption } from '../types';
import { findTeamId } from './team-matching';

function team(id: string, name: string, abbreviation: string | null = null): ImportTeamOption {
  return { id, name, abbreviation, groupId: 'group', groupName: 'Grupo A' };
}

const TEAMS = [
  team('shr', 'SHR', null),
  team('mira', 'Clube Handebol Miraíma', 'CHM'),
  team('potiguar-a', 'Potiguar Handcobra', 'PHC'),
  team('potiguar-b', 'Potiguar de Melancias', 'PDM'),
];

describe('findTeamId', () => {
  it.each([
    ['the exact name', 'SHR', 'shr'],
    ['the name ignoring case and accents', 'CLUBE HANDEBOL MIRAIMA', 'mira'],
    ['the abbreviation', 'phc', 'potiguar-a'],
    ['a name that starts with the text, when only one does', 'Clube', 'mira'],
  ])('finds the team by %s', (_description, text, expected) => {
    expect(findTeamId(TEAMS, text)).toBe(expected);
  });

  it('leaves the choice to the user when more than one team could be it', () => {
    expect(findTeamId(TEAMS, 'Potiguar')).toBe('');
  });

  it.each([[''], ['   '], ['Time que não existe']])('finds nothing for "%s"', (text) => {
    expect(findTeamId(TEAMS, text)).toBe('');
  });
});
