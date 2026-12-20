import { BadRequestException } from '@nestjs/common';
import { Gender } from '../../category/enums/gender.enum';
import type { CategoryService } from '../../category/services/category.service';
import type { EditionService } from '../../edition/services/edition.service';
import { SubEventType } from '../../sub-event/enums/sub-event-type.enum';
import type { SubEventService } from '../../sub-event/services/sub-event.service';
import { ReportCatalogService } from './report-catalog.service';

const EDITION_ID = '6f1c1c38-6d8a-4c4e-9a43-1d0f2f0a0001';
const FUTSAL_ID = '6f1c1c38-6d8a-4c4e-9a43-1d0f2f0a0002';
const SUB_15_ID = '6f1c1c38-6d8a-4c4e-9a43-1d0f2f0a0003';
const ADULT_ID = '6f1c1c38-6d8a-4c4e-9a43-1d0f2f0a0004';
const OTHER_EDITION_CATEGORY_ID = '6f1c1c38-6d8a-4c4e-9a43-1d0f2f0a0005';

function createService(): ReportCatalogService {
  const editionService = {
    findByIdOrFail: jest.fn().mockResolvedValue({ id: EDITION_ID, name: 'JOCEVS 2026' }),
  };
  const subEventService = {
    listByEdition: jest
      .fn()
      .mockResolvedValue([{ id: FUTSAL_ID, type: SubEventType.JOCEV_FUTSAL }]),
  };
  const categoryService = {
    listBySubEvents: jest.fn().mockResolvedValue([
      { id: SUB_15_ID, subEventId: FUTSAL_ID, name: 'Sub-15', gender: Gender.MALE },
      { id: ADULT_ID, subEventId: FUTSAL_ID, name: 'Adulto', gender: Gender.FEMALE },
    ]),
  };
  return new ReportCatalogService(
    editionService as unknown as EditionService,
    subEventService as unknown as SubEventService,
    categoryService as unknown as CategoryService,
  );
}

describe('ReportCatalogService', () => {
  it('describes and keeps only the chosen categories of the edition', async () => {
    const scope = await createService().resolveScope({
      editionId: EDITION_ID,
      categoryIds: [ADULT_ID],
    });

    expect(scope).toEqual({
      editionName: 'JOCEVS 2026',
      description: 'Futsal: Adulto Feminino',
      modalities: [{ label: 'Futsal', categories: [{ id: ADULT_ID, label: 'Adulto Feminino' }] }],
    });
  });

  it('refuses a category from another edition, pointing at the category field', async () => {
    const request = { editionId: EDITION_ID, categoryIds: [SUB_15_ID, OTHER_EDITION_CATEGORY_ID] };

    const error = await createService()
      .resolveScope(request)
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(BadRequestException);
    expect((error as BadRequestException).getResponse()).toMatchObject({
      code: 'REPORT_CATEGORY_NOT_IN_EDITION',
      field: 'categoryIds',
    });
  });
});
