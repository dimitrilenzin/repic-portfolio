'use client';

import { ProjectCategory, CATEGORY_ICONS } from '@/types/project';

interface ProjectImageProps {
  src: string;
  alt: string;
  category: ProjectCategory;
  index: number;
  total: number;
}

export default function ProjectImage({ src, alt, category, index, total }: ProjectImageProps) {
  return (
    <div className="relative bg-gradient-to-br from-blue-50 to-green-50" style={{ height: '260px' }}>
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        onError={(e) => {
          const el = e.target as HTMLImageElement;
          el.style.display = 'none';
          el.parentElement!.innerHTML = `<div class="flex items-center justify-center h-full text-6xl">${CATEGORY_ICONS[category]}</div>`;
        }}
      />
      <div className="absolute bottom-2 right-2 bg-black/40 text-white text-xs px-2 py-0.5 rounded-full">
        Bild {index + 1}/{total}
      </div>
    </div>
  );
}
