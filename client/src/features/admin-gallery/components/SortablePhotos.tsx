import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import type { ReactElement, ReactNode } from 'react';
import { movePhotoOver } from '../lib/move-photo';

const MOUSE_DRAG_DISTANCE_IN_PIXELS = 8;
const TOUCH_HOLD_IN_MILLISECONDS = 250;
const TOUCH_TOLERANCE_IN_PIXELS = 8;

interface SortablePhotosProps {
  photoIds: string[];
  onReorder: (photoIds: string[]) => void;
  children: ReactNode;
}

export function SortablePhotos({
  photoIds,
  onReorder,
  children,
}: Readonly<SortablePhotosProps>): ReactElement {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: MOUSE_DRAG_DISTANCE_IN_PIXELS } }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: TOUCH_HOLD_IN_MILLISECONDS,
        tolerance: TOUCH_TOLERANCE_IN_PIXELS,
      },
    }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent): void => {
    if (!over || active.id === over.id) {
      return;
    }
    onReorder(movePhotoOver(photoIds, String(active.id), String(over.id)));
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={photoIds} strategy={rectSortingStrategy}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{children}</ul>
      </SortableContext>
    </DndContext>
  );
}
