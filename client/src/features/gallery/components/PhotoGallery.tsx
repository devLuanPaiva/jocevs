'use client';

import { useState, type ReactElement } from 'react';
import { LoadMoreFooter } from '@/components/ui/LoadMoreFooter';
import { useLoadMore } from '@/lib/pagination/use-load-more';
import { usePhotoSelection } from '../hooks/use-photo-selection';
import { findImageIndex } from '../lib/find-image';
import { photosShownLabel } from '../lib/photo-count-label';
import type { GalleryPage } from '../types';
import { GalleryThumb } from './GalleryThumb';
import { GalleryToolbar } from './GalleryToolbar';
import { PhotoLightbox } from './PhotoLightbox';

interface PhotoGalleryProps {
  initialPage: GalleryPage;
  loadPage: (offset: number) => Promise<GalleryPage | null>;
  fileBase: string;
  shareText: string;
  initialPhotoId?: string | null;
}

export function PhotoGallery({
  initialPage,
  loadPage,
  fileBase,
  shareText,
  initialPhotoId = null,
}: Readonly<PhotoGalleryProps>): ReactElement {
  const gallery = useLoadMore(initialPage, loadPage);
  const images = gallery.items;
  const [openIndex, setOpenIndex] = useState<number | null>(() =>
    findImageIndex(images, initialPhotoId),
  );
  const selection = usePhotoSelection(images, fileBase);

  return (
    <div className="flex flex-col gap-4">
      <GalleryToolbar
        isSelecting={selection.isSelecting}
        selectedCount={selection.selectedIds.size}
        totalCount={images.length}
        isDownloading={selection.isDownloading}
        onStartSelecting={selection.start}
        onCancel={selection.cancel}
        onSelectAll={selection.selectAll}
        onDownload={selection.downloadSelected}
      />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {images.map((image, index) => (
          <li key={image.id}>
            <GalleryThumb
              image={image}
              position={index + 1}
              total={gallery.total}
              isSelecting={selection.isSelecting}
              isSelected={selection.selectedIds.has(image.id)}
              onActivate={() =>
                selection.isSelecting ? selection.toggle(image.id) : setOpenIndex(index)
              }
            />
          </li>
        ))}
      </ul>
      <LoadMoreFooter
        summary={photosShownLabel(images.length, gallery.total)}
        hasMore={gallery.hasMore}
        isLoading={gallery.isLoading}
        hasFailed={gallery.hasFailed}
        onLoadMore={gallery.loadMore}
      />
      <PhotoLightbox
        images={images}
        fileBase={fileBase}
        shareText={shareText}
        openIndex={openIndex}
        onChange={setOpenIndex}
      />
    </div>
  );
}
