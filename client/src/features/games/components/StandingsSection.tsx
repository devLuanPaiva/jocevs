import type { ReactElement } from 'react';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Container } from '@/components/layout/Container';
import { Reveal } from '@/components/motion/Reveal';
import { WaveEdge } from '@/components/ui/WaveEdge';
import type { GroupStandings } from '../types';
import { StandingsLegend } from './StandingsLegend';
import { StandingsTable } from './StandingsTable';

interface StandingsSectionProps {
  groups: GroupStandings[];
}

export function StandingsSection({ groups }: Readonly<StandingsSectionProps>): ReactElement {
  return (
    <section aria-labelledby="standings-title" className="surface-paper">
      <WaveEdge />
      <Container className="py-16 md:py-24">
        <h2 id="standings-title" className="font-display text-5xl text-brand-900 md:text-7xl">
          Classificação
        </h2>
        {groups.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon="table"
              title="Grupos em definição"
              description="Os grupos desta categoria ainda não foram definidos. A classificação aparece assim que os jogos começarem."
            />
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {groups.map((group, index) => (
              <Reveal key={group.groupId} delay={index * 0.1}>
                <StandingsTable group={group} />
              </Reveal>
            ))}
          </div>
        )}
        <StandingsLegend />
      </Container>
    </section>
  );
}
