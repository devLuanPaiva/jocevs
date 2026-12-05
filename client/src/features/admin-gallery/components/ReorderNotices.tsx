import type { ReactElement } from 'react';

interface ReorderNoticesProps {
  errorMessage: string | null;
  canManage: boolean;
}

export function ReorderNotices({
  errorMessage,
  canManage,
}: Readonly<ReorderNoticesProps>): ReactElement {
  return (
    <>
      {errorMessage ? (
        <p role="alert" className="rounded-xl bg-danger/10 p-4 text-sm font-semibold text-danger">
          {errorMessage}
        </p>
      ) : null}
      {canManage ? (
        <p className="text-sm text-admin-muted">
          Arraste as fotos para mudar a ordem. A primeira foto é a capa do álbum.
        </p>
      ) : null}
    </>
  );
}
