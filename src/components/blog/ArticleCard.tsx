import { Link } from "react-router-dom";

interface ArticleCardProps {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  author: string;
}

const ArticleCard = ({ slug, title, excerpt, date, readTime, author }: ArticleCardProps) => {
  return (
    <article className="group py-10 border-b border-border/30 last:border-b-0">
      <Link to={`/essay/${slug}`} className="block">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <time>{date}</time>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/50" />
            <span>{readTime}</span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/50" />
            <span>{author.toLowerCase()}</span>
          </div>
          
          <h2 className="font-display text-2xl md:text-3xl text-foreground group-hover:text-primary transition-colors duration-500 leading-tight">
            {title}
          </h2>
          
          <p className="text-muted-foreground leading-relaxed font-serif text-lg max-w-2xl">
            {excerpt}
          </p>
          
          <span className="text-sm text-muted-foreground group-hover:text-primary transition-colors duration-500 inline-flex items-center gap-2 mt-2">
            Continue reading
            <svg 
              className="w-4 h-4 transform group-hover:translate-x-1 transition-transform duration-500" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </span>
        </div>
      </Link>
    </article>
  );
};

export default ArticleCard;
