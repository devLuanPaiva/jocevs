import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { findReportDefinition } from '../lib/report-kinds';
import { ReportCard } from './ReportCard';

const MODALITIES = [
  {
    modalityLabel: 'Futsal',
    categories: [
      { id: 'futsal-sub-15', label: 'Sub 15 Masculino' },
      { id: 'futsal-adult', label: 'Adulto Feminino' },
    ],
  },
  { modalityLabel: 'Handebol', categories: [{ id: 'handball-sub-17', label: 'Sub 17 Masculino' }] },
];

function renderCard(): void {
  const definition = findReportDefinition('jogos');
  if (!definition) {
    throw new Error('missing report definition');
  }
  render(<ReportCard definition={definition} modalities={MODALITIES} />);
}

function respondWith(response: Response): ReturnType<typeof vi.fn> {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ReportCard', () => {
  it('does not let the user ask for a report without any category', async () => {
    renderCard();
    const user = userEvent.setup();

    await user.click(screen.getByRole('checkbox', { name: 'Todas as modalidades e categorias' }));

    expect(screen.getByRole('button', { name: 'Baixar PDF' })).toBeDisabled();
  });

  it('asks only for the categories left checked', async () => {
    const fetchMock = respondWith(Response.json({ detail: 'x' }, { status: 400 }));
    renderCard();
    const user = userEvent.setup();

    await user.click(screen.getByRole('checkbox', { name: 'Futsal' }));
    await user.click(screen.getByRole('button', { name: 'Baixar PDF' }));

    expect(fetchMock).toHaveBeenCalledWith('/admin/relatorios/jogos?categorias=handball-sub-17');
  });

  it('shows the message the server sends when the report fails', async () => {
    respondWith(
      Response.json(
        { detail: 'Uma das categorias escolhidas não pertence a esta edição.' },
        { status: 400 },
      ),
    );
    renderCard();

    await userEvent.setup().click(screen.getByRole('button', { name: 'Baixar PDF' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Uma das categorias escolhidas não pertence a esta edição.',
    );
  });
});
