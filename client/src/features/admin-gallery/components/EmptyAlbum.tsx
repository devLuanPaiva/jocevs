import type { ReactElement } from 'react';
import { EmptyState } from '@/components/feedback/EmptyState';

export function EmptyAlbum(): ReactElement {
  return (
    <EmptyState
      tone="admin"
      icon="image"
      title="Este álbum ainda não tem fotos"
      description="Envie as primeiras fotos acima. Elas aparecem aqui na ordem do álbum."
    />
  );
}
