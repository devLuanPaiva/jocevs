import type { ReactElement } from 'react';

interface ErrorAlertProps {
  text: string;
}

export function ErrorAlert({ text }: Readonly<ErrorAlertProps>): ReactElement {
  return (
    <p role="alert" className="rounded-xl bg-danger/10 p-4 text-sm font-semibold text-danger">
      {text}
    </p>
  );
}
