import { useState } from "react";

interface InlineImageProps {
  src: string;
  alt: string;
  caption?: string;
}

const InlineImage = ({ src, alt, caption }: InlineImageProps) => {
  const [errored, setErrored] = useState(false);

  if (errored) {
    return (
      <figure className="article-image">
        <div className="w-full aspect-[16/9] bg-gradient-to-r from-slate-700 to-slate-900 flex items-center justify-center text-muted-foreground">
          Image unavailable
        </div>
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
    );
  }

  return (
    <figure className="article-image">
      <img
        src={src}
        alt={alt}
        className="w-full"
        loading="lazy"
        onError={() => setErrored(true)}
      />
      {caption && (
        <figcaption>{caption}</figcaption>
      )}
    </figure>
  );
};

export default InlineImage;
