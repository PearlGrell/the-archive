import useUserStore from "@/stores/user.store";
import { Link, useNavigate } from "react-router-dom";
import { Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from "@/helpers/api_client";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

interface ArticleCardProps {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: number;
  author: string;
  type?: "prose" | "poetry" | "article" | "essay";
  published: boolean;
  onDelete?: () => void;
}

const formatDate = (dateString: string): string => {
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, options);
}

const ArticleCard = ({ id, slug, title, excerpt, date, readTime, author, type, published, onDelete }: ArticleCardProps) => {
  const { user } = useUserStore();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleEdit = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/post/edit/${slug}`);
  };

  const [isDeleting, setIsDeleting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleDelete = (e: React.MouseEvent) => {
    // prevent link navigation and open our controlled dialog
    e.preventDefault();
    e.stopPropagation();
    setIsDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await api.delete(`/posts/${id}`);
      toast({
        title: "Success",
        description: "Post deleted successfully.",
      });
      setIsDialogOpen(false);
      if (onDelete) {
        onDelete();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete post. Please try again.",
        variant: "destructive",
      });
      console.error("Error deleting post:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <article className="group py-10 border-b border-border/30 last:border-b-0">
      <Link to={
        published ? `/posts/${slug}` : `/posts/draft_${slug}`
      } className="block">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <time>{formatDate(date)}</time>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/50" />
            <span>{readTime} min read</span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/50" />
            <span>{author.toLowerCase()}</span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/50 hidden sm:block" />
            <span className="hidden sm:block">{type}</span>
          </div>
          <div className="flex flex-row justify-between items-center">
            <h2 className="font-display text-2xl text-foreground group-hover:text-primary transition-colors duration-500 overflow-ellipsis overflow-hidden whitespace-nowrap">
              {title}
            </h2>
            {author == user?.penname && (
              <div className="flex items-center gap-3 mt-2 md:mt-0">
                <div className="text-xs px-2 py-1 text-muted-foreground">
                  {published ? "Published" : "Draft"}
                </div>
                <button
                  onClick={handleEdit}
                  className="p-2 text-muted-foreground hover:text-primary transition-colors duration-300"
                  title="Edit post"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <AlertDialogTrigger asChild>
                    <button
                      onClick={handleDelete}
                      className="p-2 text-muted-foreground hover:text-red-500 transition-colors duration-300"
                      title="Delete post"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                    <AlertDialogHeader>
                      <AlertDialogTitle className="font-display text-destructive">Delete Post</AlertDialogTitle>
                      <AlertDialogDescription className="font-serif">
                        This action cannot be undone. This will permanently delete this post.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="font-serif" onClick={(e) => { e.stopPropagation(); setIsDialogOpen(false); }}>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={(e) => { e.stopPropagation(); handleConfirmDelete(); }}
                        disabled={isDeleting}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-serif"
                      >
                        {isDeleting ? "Deleting..." : "Delete Post"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            )}
          </div>

          <p className="text-muted-foreground leading-relaxed font-serif text-md sm:text-lg max-w-full md:max-w-2xl">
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
