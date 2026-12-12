export type SubEventType =
  | 'JOCEV_HANDBALL'
  | 'JOCEV_FUTSAL'
  | 'JOCEV_BEACH_VOLLEYBALL'
  | 'CULTURAL_FESTIVAL'
  | 'EMANCIPATION_RUN'
  | 'ECOPEDAL'
  | 'EVANGELICAL_DAY'
  | 'FESTEJA_VICOSA'
  | 'OPENING_CEREMONY';

export interface SubEvent {
  id: string;
  editionId: string;
  type: SubEventType;
  name: string;
  description: string | null;
  startDate: string;
  endDate: string;
  location: string | null;
}

export interface Edition {
  id: string;
  year: number;
  name: string;
  description: string | null;
}
