import type { ReactElement } from 'react';
import type { GroupStandings, StandingRow } from '../types';

const COLUMNS = ['J', 'V', 'E', 'D', 'SG'] as const;
const POSITION_CELL = 'sticky left-0 z-10 w-10 min-w-10';
const TEAM_CELL = 'sticky left-10 z-10 w-36 min-w-36 max-w-36 sm:w-auto sm:max-w-none';

function stickyBackground(qualified: boolean): string {
  return qualified ? 'bg-[color-mix(in_srgb,var(--color-grass)_15%,white)]' : 'bg-white';
}

function cellsOf(row: StandingRow): number[] {
  return [row.played, row.wins, row.draws, row.losses, row.goalDifference];
}

const NOT_STARTED_POSITION = '–';

interface StandingRowViewProps {
  row: StandingRow;
  isGroupStarted: boolean;
}

function StandingRowView({ row, isGroupStarted }: Readonly<StandingRowViewProps>): ReactElement {
  const qualified = row.qualifiedPosition !== null;
  return (
    <tr className={`border-t border-paper ${qualified ? 'bg-grass/15' : ''}`}>
      <td
        className={`${POSITION_CELL} ${stickyBackground(qualified)} py-3 pl-4 font-display text-xl text-brand-900`}
      >
        {isGroupStarted ? row.position : NOT_STARTED_POSITION}
        {isGroupStarted && row.tied ? (
          <span title="Critérios não separaram os times">*</span>
        ) : null}
      </td>
      <th
        scope="row"
        className={`${TEAM_CELL} ${stickyBackground(qualified)} truncate py-3 pr-2 text-left font-semibold`}
      >
        {row.teamName}
        {qualified ? <span className="sr-only"> (classificado)</span> : null}
      </th>
      {cellsOf(row).map((value, index) => (
        <td key={COLUMNS[index]} className="min-w-10 py-3 text-center tabular-nums">
          {value}
        </td>
      ))}
      <td className="min-w-12 py-3 pr-4 text-right font-display text-xl tabular-nums text-brand-900">
        {row.points}
      </td>
    </tr>
  );
}

interface StandingsTableProps {
  group: GroupStandings;
}

export function StandingsTable({ group }: Readonly<StandingsTableProps>): ReactElement {
  const isGroupStarted = group.rows.some((row) => row.played > 0);
  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(7,59,134,0.12)]">
      <h3
        id={`standings-${group.groupName}`}
        className="bg-brand-900 px-5 py-3 text-left font-display text-3xl text-white"
      >
        Grupo {group.groupName}
      </h3>
      <div className="overflow-x-auto scrollbar-hidden">
        <table aria-labelledby={`standings-${group.groupName}`} className="w-full text-sm text-ink">
          <thead>
            <tr className="text-xs uppercase tracking-wide text-ink-soft">
              <th scope="col" className={`${POSITION_CELL} bg-white py-3 pl-4 text-left`}>
                #
              </th>
              <th scope="col" className={`${TEAM_CELL} bg-white py-3 text-left`}>
                Time
              </th>
              {COLUMNS.map((column) => (
                <th key={column} scope="col" className="min-w-10 py-3 text-center">
                  {column}
                </th>
              ))}
              <th scope="col" className="min-w-12 py-3 pr-4 text-right">
                Pts
              </th>
            </tr>
          </thead>
          <tbody>
            {group.rows.map((row) => (
              <StandingRowView key={row.teamId} row={row} isGroupStarted={isGroupStarted} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
