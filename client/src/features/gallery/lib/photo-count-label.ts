export function photoCountLabel(count: number): string {
  if (count === 0) {
    return 'Sem fotos';
  }
  return count === 1 ? '1 foto' : `${count} fotos`;
}

export function photosShownLabel(shown: number, total: number): string {
  return `Mostrando ${shown} de ${total} fotos`;
}
