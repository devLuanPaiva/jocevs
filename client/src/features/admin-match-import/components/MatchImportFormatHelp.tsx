import type { ReactElement } from 'react';

const COLUMNS = [
  ['sport', 'FUTSAL ou HANDBALL'],
  ['category', 'Nome da categoria, como está cadastrada (ex.: Sub-18 Feminino)'],
  ['date', 'Data no formato AAAA-MM-DD (ex.: 2026-12-05)'],
  ['time', 'Horário no formato HH:MM (ex.: 08:40)'],
  ['team_a', 'Nome (ou sigla) do primeiro time. O painel tenta achar o time cadastrado'],
  ['team_b', 'Nome (ou sigla) do segundo time'],
  ['location', 'GINASIO, PRACA_1 ou PRACA_2 (opcional)'],
  ['group', 'Opcional: o grupo vem dos times cadastrados'],
];

export function MatchImportFormatHelp(): ReactElement {
  return (
    <details className="rounded-2xl border border-admin-line bg-admin-surface p-4 text-sm">
      <summary className="min-h-11 cursor-pointer font-semibold">Formato do arquivo</summary>
      <p className="mt-2 text-admin-muted">
        Primeira linha com os nomes das colunas. São importadas só as partidas da fase de grupos, e
        os times e os grupos precisam já estar cadastrados. Quando o painel não reconhece um time,
        escolha o correto na lista. Nada é salvo antes de você confirmar e, se alguma partida
        falhar, nenhuma é cadastrada.
      </p>
      <dl className="mt-3 grid gap-2 sm:grid-cols-[10rem_1fr]">
        {COLUMNS.map(([column, description]) => (
          <div key={column} className="contents">
            <dt className="font-mono font-semibold">{column}</dt>
            <dd className="text-admin-muted">{description}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
