import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { GalleryImage, GalleryPage } from '../types';
import { PhotoGallery } from './PhotoGallery';

function image(id: string): GalleryImage {
  return {
    id,
    storageKey: `sub-events/test/photo-${id}.webp`,
    thumbUrl: `https://cdn.example.com/${id}.webp`,
    largeUrl: `https://cdn.example.com/${id}.webp`,
  };
}

function page(ids: string[], total: number, nextOffset: number | null): GalleryPage {
  return { items: ids.map(image), total, nextOffset };
}

function renderGallery(
  initialPage: GalleryPage,
  loadPage: (offset: number) => Promise<GalleryPage | null>,
): void {
  render(
    <PhotoGallery
      initialPage={initialPage}
      loadPage={loadPage}
      fileBase="festividade-vicosa"
      shareText="Foto de teste"
    />,
  );
}

describe('PhotoGallery', () => {
  it('shows only the first page and says how many photos there are in total', () => {
    renderGallery(page(['a', 'b'], 5, 2), vi.fn());

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('Mostrando 2 de 5 fotos')).toBeInTheDocument();
  });

  it('adds the next photos at the end when "Ver mais fotos" is pressed', async () => {
    const loadPage = vi.fn().mockResolvedValue(page(['c', 'd'], 5, 4));
    renderGallery(page(['a', 'b'], 5, 2), loadPage);

    await userEvent.click(screen.getByRole('button', { name: 'Ver mais fotos' }));

    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(4));
    expect(loadPage).toHaveBeenCalledWith(2);
    expect(screen.getByText('Mostrando 4 de 5 fotos')).toBeInTheDocument();
  });

  it('removes the button once every photo is on the screen', async () => {
    renderGallery(page(['a', 'b'], 3, 2), vi.fn().mockResolvedValue(page(['c'], 3, null)));

    await userEvent.click(screen.getByRole('button', { name: 'Ver mais fotos' }));

    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Ver mais fotos' })).not.toBeInTheDocument(),
    );
  });

  it('has no button when the whole gallery fits in the first page', () => {
    renderGallery(page(['a', 'b'], 2, null), vi.fn());

    expect(screen.queryByRole('button', { name: 'Ver mais fotos' })).not.toBeInTheDocument();
  });

  it('shows the error and keeps the button when the next photos fail to load', async () => {
    renderGallery(page(['a', 'b'], 5, 2), vi.fn().mockResolvedValue(null));

    await userEvent.click(screen.getByRole('button', { name: 'Ver mais fotos' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar mais fotos',
    );
    expect(screen.getByRole('button', { name: 'Ver mais fotos' })).toBeEnabled();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });
});
