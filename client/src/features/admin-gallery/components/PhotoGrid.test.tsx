import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { FormErrorState } from '@/lib/forms/form-errors';
import type { LoadedItems } from '@/lib/pagination/load-more';
import type { GridPhoto } from '../types';
import { PhotoGrid } from './PhotoGrid';

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal(): void {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(): void {
    this.removeAttribute('open');
  };
});

const OK: FormErrorState = { errorMessage: null, errorField: null };
const REFUSED: FormErrorState = {
  errorMessage: 'A ordem enviada é inválida.',
  errorField: 'photoIds',
};

function photoUrl(id: string): string {
  return `https://cdn.example.com/${id}.webp`;
}

function page(ids: string[], total: number, nextOffset: number | null): LoadedItems<GridPhoto> {
  return { items: ids.map((id) => ({ id, url: photoUrl(id) })), total, nextOffset };
}

function shownIds(): string[] {
  return screen
    .getAllByRole('img')
    .map((image) => (image.getAttribute('src') ?? '').split('/').pop()?.replace('.webp', '') ?? '');
}

function renderGrid(
  initialPage: LoadedItems<GridPhoto>,
  reorderAction: (photoIds: string[]) => Promise<FormErrorState>,
  deleteAction: (photoId: string) => Promise<FormErrorState> = vi.fn(),
): void {
  render(
    <PhotoGrid
      initialPage={initialPage}
      loadPage={vi.fn()}
      canManage
      reorderAction={reorderAction}
      deleteAction={deleteAction}
    />,
  );
}

async function deleteSelected(photoNames: string[]): Promise<void> {
  await userEvent.click(screen.getByRole('button', { name: 'Selecionar fotos' }));
  for (const name of photoNames) {
    await userEvent.click(screen.getByRole('checkbox', { name }));
  }
  await userEvent.click(screen.getByRole('button', { name: 'Excluir selecionadas' }));
  await userEvent.click(screen.getByRole('button', { name: 'Excluir fotos', hidden: true }));
}

describe('PhotoGrid', () => {
  it('marks only the first photo as the album cover, and follows it when the order changes', async () => {
    renderGrid(page(['a', 'b', 'c'], 3, null), vi.fn().mockResolvedValue(OK));

    expect(screen.getAllByText('Capa')).toHaveLength(1);
    await userEvent.click(screen.getAllByRole('button', { name: 'Depois ›' })[0] as HTMLElement);

    await waitFor(() => expect(shownIds()).toEqual(['b', 'a', 'c']));
    const cover = screen.getByText('Capa').closest('li');
    expect(cover?.querySelector('img')?.getAttribute('src')).toBe(photoUrl('b'));
  });

  it('moves the photo on the screen once the api accepts the new order', async () => {
    const reorderAction = vi.fn().mockResolvedValue(OK);
    renderGrid(page(['a', 'b', 'c'], 3, null), reorderAction);

    await userEvent.click(screen.getAllByRole('button', { name: 'Depois ›' })[0] as HTMLElement);

    await waitFor(() => expect(shownIds()).toEqual(['b', 'a', 'c']));
    expect(reorderAction).toHaveBeenCalledWith(['b', 'a', 'c']);
  });

  it('sends only the photos that are on the screen when the gallery has more', async () => {
    const reorderAction = vi.fn().mockResolvedValue(OK);
    renderGrid(page(['a', 'b', 'c'], 250, 3), reorderAction);

    await userEvent.click(screen.getAllByRole('button', { name: 'Depois ›' })[1] as HTMLElement);

    await waitFor(() => expect(reorderAction).toHaveBeenCalledWith(['a', 'c', 'b']));
    expect(screen.getByText('Mostrando 3 de 250 fotos')).toBeInTheDocument();
  });

  it('keeps the order and shows the message when the api refuses the new order', async () => {
    renderGrid(page(['a', 'b', 'c'], 3, null), vi.fn().mockResolvedValue(REFUSED));

    await userEvent.click(screen.getAllByRole('button', { name: 'Depois ›' })[0] as HTMLElement);

    expect(await screen.findByRole('alert')).toHaveTextContent('A ordem enviada é inválida.');
    expect(shownIds()).toEqual(['a', 'b', 'c']);
  });

  it('does not let the last photo on the screen move forward past photos that are not loaded', () => {
    renderGrid(page(['a', 'b'], 250, 2), vi.fn());

    const [, lastPhotoButton] = screen.getAllByRole('button', { name: 'Depois ›' });

    expect(lastPhotoButton).toBeDisabled();
  });

  it('deletes the selected photos one request each and keeps the ones that were not selected', async () => {
    const deleteAction = vi.fn().mockResolvedValue(OK);
    renderGrid(page(['a', 'b', 'c'], 3, null), vi.fn(), deleteAction);

    await deleteSelected(['Selecionar a foto 1', 'Selecionar a foto 3']);

    await waitFor(() => expect(shownIds()).toEqual(['b']));
    expect(deleteAction).toHaveBeenCalledTimes(2);
    expect(deleteAction).toHaveBeenCalledWith('a');
    expect(deleteAction).toHaveBeenCalledWith('c');
  });

  it('keeps a photo on the screen when the api refuses to delete it, and tells why', async () => {
    const deleteAction = vi
      .fn()
      .mockResolvedValueOnce({ errorMessage: 'Foto não encontrada.', errorField: 'id' })
      .mockResolvedValue(OK);
    renderGrid(page(['a', 'b'], 2, null), vi.fn(), deleteAction);

    await deleteSelected(['Selecionar a foto 1', 'Selecionar a foto 2']);

    expect(await screen.findByRole('alert')).toHaveTextContent('Foto não encontrada.');
    expect(shownIds()).toHaveLength(1);
  });
});
