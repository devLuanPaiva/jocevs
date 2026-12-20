import type { BackupDefinition } from '../types';

export const BACKUP_DEFINITIONS: BackupDefinition[] = [
  {
    entity: 'sub-events',
    title: 'Modalidades e eventos',
    description: 'A programação da edição. Sem ela o site não monta os filtros nem os álbuns.',
  },
  {
    entity: 'categories',
    title: 'Categorias',
    description: 'As categorias de cada modalidade, usadas nos jogos e na classificação.',
  },
  {
    entity: 'teams',
    title: 'Times',
    description: 'Os times de todas as categorias, com nome, cidade e foto.',
  },
  {
    entity: 'groups',
    title: 'Grupos e classificação',
    description: 'Os grupos de cada categoria com a tabela de classificação do momento.',
  },
  {
    entity: 'matches',
    title: 'Partidas',
    description: 'Todas as partidas com horário, local, placar e melhor jogador.',
  },
  {
    entity: 'galleries',
    title: 'Galerias',
    description: 'A lista de fotos de cada álbum. As fotos em si já ficam guardadas no S3.',
  },
];
