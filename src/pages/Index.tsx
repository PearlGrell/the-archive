import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ArticleCard from "@/components/blog/ArticleCard";
import heroImage from "@/assets/hero-writer.jpg";
import { appName } from "@/constants";
import { PostMeta } from "@/types";
import { useEffect, useState } from "react";
import api from "@/helpers/api_client";

interface State {
  articles: PostMeta[];
  error: string | null;
  loading: boolean;
}

const Index = () => {
  const [state, setState] = useState<State>({ articles: [], error: null, loading: true });

  useEffect(() => {
    const fetchArticles = async () => {
      setState((prevState) => ({ ...prevState, loading: true }));
      try {
        const response = await api.get('/posts?published=true&limit=10&sort=createdAt&order=desc');
        setState({ articles: response.data.data, error: null, loading: false });
      }
      catch (error) {
        setState({ articles: [], error: "Failed to load articles.", loading: false });
        console.error("Error fetching articles:", error);
      }
    };
    fetchArticles();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative h-[70vh] min-h-[500px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Writer's desk with typewriter"
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/60 to-background" />
        </div>

        <div className="relative z-10 text-center px-6 max-w-3xl mx-auto animate-fade-in-up-slow" style={{ animationFillMode: 'both' }}>
          <h1 className="font-display text-4xl md:text-6xl lg:text-7xl text-foreground mb-6 leading-tight tracking-tight">
            {appName}
          </h1>
          <p className="font-serif text-lg md:text-xl text-muted-foreground max-w-xl mx-auto leading-relaxed">
            A repository of inked thoughts and half-remembered truths, where time lingers and meaning gathers in the margins.
          </p>
        </div>
      </section>

      {/* Articles List */}
      <main className="container mx-auto px-6 max-w-3xl pt-16 pb-8">
        <div className="border-t border-border/30 mb-8" />

        <p className="text-sm text-muted-foreground mb-12 tracking-widest uppercase">
          Recent Articles
        </p>

        <div>
          {state.articles.length > 0 && state.articles.map((article, index) => (
            <div 
              key={article.slug}
              className="animate-fade-in-up"
              style={{ animationDelay: `${0.2 + index * 0.1}s`, animationFillMode: 'both' }}
            >
              <ArticleCard {...article} />
            </div>
          ))}
          {
            state.loading && (
              <p className="text-muted-foreground">Loading articles...</p>
            )
          }
          {
            !state.loading && state.articles.length === 0 && (
              <p className="text-muted-foreground">No articles found.</p>
            )
          }
          {
            state.error && (
              <p className="text-red-500">{state.error}</p>
            )
          }
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
