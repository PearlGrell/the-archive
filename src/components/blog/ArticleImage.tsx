interface ArticleImageProps {
  src: string;
  alt: string;
  caption?: string;
  fullWidth?: boolean;
}

const ArticleImage = ({ src, alt, caption, fullWidth = false }: ArticleImageProps) => {
  return (
    <figure className={fullWidth ? "article-image-full" : "article-image"}>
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

export default ArticleImage;
