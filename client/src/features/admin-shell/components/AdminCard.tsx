import type { ReactElement, ReactNode } from 'react';

interface AdminCardProps {
  titleId: string;
  title: string;
  description: string;
  children: ReactNode;
}

export function AdminCard({
  titleId,
  title,
  description,
  children,
}: Readonly<AdminCardProps>): ReactElement {
  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-4 rounded-2xl border border-admin-line bg-admin-surface p-5"
    >
      <header className="flex flex-col gap-1">
        <h2 id={titleId} className="text-lg font-bold">
          {title}
        </h2>
        <p className="text-sm text-admin-muted">{description}</p>
      </header>
      {children}
    </section>
  );
}
