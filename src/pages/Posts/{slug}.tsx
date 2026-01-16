import { useParams, Link, useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Content from "@/components/blog/Content";
import { PostWithAuthor } from "@/types";
import { Heart, Edit } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import api from "@/helpers/api_client";
import useUserStore from "@/stores/user.store";
import { useToast } from "@/hooks/use-toast";

const formatDate = (dateString: string): string => {
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, options);
}

interface state {
  article: PostWithAuthor | null;
  error: string | null;
}

const Post = () => {
  const { slug } = useParams();
  const { user } = useUserStore();
  const [state, setState] = useState<state>({ article: null, error: null });
  const { toast } = useToast();
  const navigate = useNavigate();

  const toggleLike = useCallback(async () => {
    if (!state.article) return;
    if (!user) {
      toast({
        title: "Login required",
        description: "You must be logged in to like articles.",
        variant: "destructive",
      });
      return;
    }

    const originalLikedBy = state.article.likedBy;
    const isLikedByUser = originalLikedBy.includes(user.id);
    const newLikedBy = isLikedByUser ? originalLikedBy.filter((id) => id !== user.id) : [...originalLikedBy, user.id];

    setState((prevState) => prevState.article ? { ...prevState, article: { ...prevState.article, likedBy: newLikedBy } } : prevState);

    try {
      const res = await api.post(`/posts/${state.article.id}/like`);
      if (typeof res.data.liked === 'boolean') {
        setState((prevState) => {
          if (!prevState.article) return prevState;
          const serverLikedBy = res.data.liked ? Array.from(new Set([...(prevState.article.likedBy || []), user.id])) : (prevState.article.likedBy || []).filter((id) => id !== user.id);
          return { ...prevState, article: { ...prevState.article, likedBy: serverLikedBy } };
        });
      }
    }
    catch (error) {
      setState((prevState) => prevState.article ? { ...prevState, article: { ...prevState.article, likedBy: originalLikedBy } } : prevState);
      toast({
        title: "Error",
        description: "Failed to like the article. Please try again later.",
        variant: "destructive",
      });
      console.error("Error liking post:", error);
    }
  }, [state.article, user, toast]);

  useEffect(() => {
    if (slug.startsWith("draft-") && !user) {
      setState({ article: null, error: "Article not found." });
      return;
    }
    const fetchPost = async () => {
      try {
        let request = `/posts/${slug}?published=true`;
        if (slug.startsWith("draft_")) {
          request = `/posts/${slug.slice(6)}?authorId=${user?.id}`;
        }
        const response = await api.get(request);
        const data = response.data.data;
        if (data.length === 0) {
          setState({ article: null, error: "Article not found." });
          return;
        }
        setState({ article: data[0], error: null });
      } catch (error) {
        setState({ article: null, error: "Failed to load article." });
        console.error("Error fetching post:", error);
      }
    };

    fetchPost();
  }, [slug, user]);

  if (state.error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Header />
        <main className="flex-grow flex flex-col items-center justify-center gap-4">
          <p className="text-red-500">{state.error}</p>
          <div onClick={() => navigate(-1)} className="text-muted-foreground hover:text-foreground underline cursor-pointer">
            Back to posts
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!state.article) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <p className="text-muted-foreground">Loading article...</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <article className="pt-32 pb-16">
        <header className="container mx-auto px-6 max-w-3xl mb-12 animate-fade-in-up cursor-pointer" style={{ animationFillMode: 'both' }}>
          <div
            onClick={() => navigate(-1)}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-500 inline-flex items-center gap-2 mb-8"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
            </svg>
            Back to posts
          </div>

          <div className="flex flex-row items-center">
            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
              <span>{formatDate(state.article.createdAt)}</span>
              <span className="w-1 h-1 rounded-full bg-muted-foreground/50" />
              <span>{state.article.readTime} min read</span>
              <span className="w-1 h-1 rounded-full bg-muted-foreground/50" />
              <span>{state.article.type}</span>
            </div>
          </div>

          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-foreground leading-tight tracking-tight">
            {state.article.title}
          </h1>

          {!state.article.published && user && state.article.authorId === user.id && (
            <button
              onClick={() => navigate(`/post/edit/${state.article!.slug}`)}
              className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-sm bg-primary text-primary-foreground hover:bg-primary/90 rounded-md transition-colors duration-300"
            >
              <Edit className="w-4 h-4" />
              Edit Draft
            </button>
          )}

        </header>

        <div className="container mx-auto px-6 max-w-3xl animate-fade-in-up-slow" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
          <div className="prose-dark">
            <Content blocks={state.article.content}></Content>
          </div>
        </div>

        <div className="container mx-auto px-6 max-w-3xl mt-16 mb-8 flex items-center justify-between text-sm text-muted-foreground">
          <span className="cursor-pointer hover:text-foreground" onClick={() => {navigate(`/posts?authorId=${state.article.authorId}`)}}>{state.article.author.penname}</span>
          <div className="flex items-center gap-4">
            <span>{state.article.views} views</span>
            <span>{state.article.likedBy.length} likes</span>
            <button className="flex items-center gap-1 hover:text-foreground transition-colors duration-500" onClick={toggleLike}>
              <Heart className={`w-4 h-4 ${user && state.article.likedBy.includes(user.id) ? "fill-red-500" : ""}`} />
              Like
            </button>
          </div>
        </div>
      </article>
      <Footer />
    </div>
  );
};

export default Post;