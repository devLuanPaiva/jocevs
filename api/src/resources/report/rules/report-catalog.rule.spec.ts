import { Gender } from '../../category/enums/gender.enum';
import { SubEventType } from '../../sub-event/enums/sub-event-type.enum';
import { buildCatalog } from './report-catalog.rule';

const FUTSAL = { id: 'futsal', type: SubEventType.JOCEV_FUTSAL };
const HANDBALL = { id: 'handball', type: SubEventType.JOCEV_HANDBALL };
const RUN = { id: 'run', type: SubEventType.EMANCIPATION_RUN };

function category(
  id: string,
  name: string,
  subEventId = FUTSAL.id,
): {
  id: string;
  subEventId: string;
  name: string;
  gender: Gender;
} {
  return { id, subEventId, name, gender: Gender.MALE };
}

describe('buildCatalog', () => {
  it('lists only championship modalities, futsal first', () => {
    const catalog = buildCatalog([HANDBALL, RUN, FUTSAL], []);

    expect(catalog.map(({ label }) => label)).toEqual(['Futsal', 'Handebol']);
  });

  it('orders the categories by age the way people read them', () => {
    const [futsal] = buildCatalog(
      [FUTSAL],
      [category('c1', 'Sub-17'), category('c2', 'Sub-9'), category('c3', 'Sub-11')],
    );

    expect(futsal?.categories.map(({ label }) => label)).toEqual([
      'Sub 9 Masculino',
      'Sub 11 Masculino',
      'Sub 17 Masculino',
    ]);
  });

  it('puts each category under its own modality', () => {
    const catalog = buildCatalog([FUTSAL, HANDBALL], [category('c1', 'Adulto', HANDBALL.id)]);

    expect(catalog.map(({ categories }) => categories.length)).toEqual([0, 1]);
  });
});
