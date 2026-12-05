import { useEffect } from 'react';

export function useWarnBeforeLeaving(isActive: boolean): void {
  useEffect(() => {
    if (!isActive) {
      return undefined;
    }
    const warn = (event: BeforeUnloadEvent): void => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isActive]);
}
