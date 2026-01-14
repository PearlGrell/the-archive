import { TextSpan } from "@/types";
import InlineText from "./InlineText";

interface InlineImageProps {
  src: string;
  alt: string;
  caption?: string;
}

const InlineImage = ({ src, alt, caption }: InlineImageProps) => {
  return (
    <figure className="article-image">
      <img
        src={src}
        alt={alt}
        className="w-full"
        loading="lazy"
      />
      {caption && (
        <figcaption>{caption}</figcaption>
      )}
    </figure>
  );
};

export default InlineImage;
