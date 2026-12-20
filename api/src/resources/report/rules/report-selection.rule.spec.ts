import {
  describeSelection,
  findUnknownCategoryId,
  selectCategories,
  type ReportModality,
} from './report-selection.rule';

const CATALOG: ReportModality[] = [
  {
    label: 'Futsal',
    categories: [
      { id: 'futsal-sub-15', label: 'Sub 15 Masculino' },
      { id: 'futsal-adult', label: 'Adulto Feminino' },
    ],
  },
  { label: 'Handebol', categories: [{ id: 'handball-sub-17', label: 'Sub 17 Masculino' }] },
];

describe('selectCategories', () => {
  it('keeps the whole catalog when no category is chosen', () => {
    expect(selectCategories(CATALOG, undefined)).toEqual(CATALOG);
  });

  it('keeps only the chosen categories and drops modalities left empty', () => {
    expect(selectCategories(CATALOG, ['futsal-adult'])).toEqual([
      { label: 'Futsal', categories: [{ id: 'futsal-adult', label: 'Adulto Feminino' }] },
    ]);
  });
});

describe('findUnknownCategoryId', () => {
  it('points out a category that is not part of the edition', () => {
    expect(findUnknownCategoryId(CATALOG, ['futsal-adult', 'other-edition'])).toBe('other-edition');
  });

  it('accepts categories that all belong to the edition', () => {
    expect(findUnknownCategoryId(CATALOG, ['futsal-adult', 'handball-sub-17'])).toBeUndefined();
  });
});

describe('describeSelection', () => {
  it.each([
    { chosen: undefined, expected: 'Todas as modalidades e categorias' },
    {
      chosen: ['futsal-sub-15', 'futsal-adult'],
      expected: 'Futsal: todas as categorias',
    },
    {
      chosen: ['futsal-sub-15', 'handball-sub-17'],
      expected: 'Futsal: Sub 15 Masculino · Handebol: todas as categorias',
    },
  ])('describes $chosen as "$expected"', ({ chosen, expected }) => {
    expect(describeSelection(CATALOG, selectCategories(CATALOG, chosen))).toBe(expected);
  });
});
