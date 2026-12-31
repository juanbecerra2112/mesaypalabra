import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface ImagenEditorialProps {
  src: string;
  alt: string;
  pieDeFoto?: string;
  relacionAspecto?: '16/9' | '4/3' | 'auto';
  claseContenedor?: string;
  claseImagen?: string;
}

export function ImagenEditorial({
  src,
  alt,
  pieDeFoto,
  relacionAspecto = '4/3',
  claseContenedor = '',
  claseImagen = '',
}: ImagenEditorialProps) {
  const [errorCarga, setErrorCarga] = useState(false);

  const aspectClass =
    relacionAspecto === '16/9'
      ? 'aspect-video'
      : relacionAspecto === '4/3'
        ? 'aspect-[4/3]'
        : 'flex-1';

  return (
    <figure className={`m-0 ${claseContenedor}`}>
      <div
        className={`relative overflow-hidden rounded-sm border border-[#E7E2D8] bg-[#F3EFE8] dark:border-[#332F29] dark:bg-[#24211D] ${aspectClass}`}
      >
        {!errorCarga ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setErrorCarga(true)}
            className={`h-full w-full object-cover ${claseImagen}`}
          />
        ) : (
          <div className="flex h-full min-h-[180px] w-full flex-col items-center justify-center gap-2 p-6 text-center text-[#525753] dark:text-[#AEA79B]">
            <BookOpen className="h-6 w-6 text-[#B08D57] dark:text-[#D4B277]" aria-hidden="true" />
            <span className="font-serif text-sm italic">{alt}</span>
          </div>
        )}
      </div>
      {pieDeFoto && (
        <figcaption className="mt-2 font-serif text-xs italic text-[#525753] dark:text-[#AEA79B]">
          {pieDeFoto}
        </figcaption>
      )}
    </figure>
  );
}
