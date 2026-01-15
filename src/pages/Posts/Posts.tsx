import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { useToast } from "@/hooks/use-toast";
import useUserStore from "@/stores/user.store";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "@/helpers/api_client";
import { PostMeta } from "@/types";
import ArticleCard from "@/components/blog/ArticleCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter } from "lucide-react";
import { set } from "date-fns";

interface State {
    posts: PostMeta[];
    loading: boolean;
    error: string | null;
    hasMore: boolean;
}

export const Posts = () => {
    const { user } = useUserStore();
    const { toast } = useToast();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const [state, setState] = useState<State>({
        posts: [],
        loading: true,
        error: null,
        hasMore: true,
    });

    const [filters, setFilters] = useState({
        q: searchParams.get("q") || "",
        type: searchParams.get("type") || "all",
        sort: searchParams.get("sort") || "createdAt",
        order: searchParams.get("order") || "desc",
        published: searchParams.get("published") || "true",
    });

    const [page, setPage] = useState(0);
    const limit = 10;

    const authorId = searchParams.get("authorId");
    const actualAuthorId = authorId === "me" ? user?.id : authorId;

    useEffect(() => {
        if (authorId === "me" && !user) {
            toast({
                title: "Login required",
                description: "You must be logged in to view your posts.",
                variant: "destructive",
            });
            navigate("/login");
            return;
        }
    }, [authorId, user, navigate, toast]);

    useEffect(() => {
        const fetchPosts = async () => {
            if (authorId === "me" && !user) return;

            setState(prev => ({ ...prev, loading: true, error: null }));

            try {
                const params = new URLSearchParams({
                    limit: limit.toString(),
                    offset: (page * limit).toString(),
                    published: filters.published,
                    sort: filters.sort,
                    order: filters.order,
                });

                if (actualAuthorId) params.append("authorId", actualAuthorId.toString());
                if (filters.type !== "all") params.append("type", filters.type);
                if (filters.q) params.append("q", filters.q);

                const response = await api.get(`/posts?${params.toString()}`);
                const posts = response.data.data;
                setState(prev => ({
                    posts: page === 0 ? posts : [...prev.posts, ...posts],
                    loading: false,
                    error: null,
                    hasMore: posts.length === limit,
                }));
            } catch (error) {
                setState(prev => ({
                    ...prev,
                    loading: false,
                    error: "Failed to load posts.",
                }));
                toast({
                    title: "Error",
                    description: "Failed to load posts. Please try again.",
                    variant: "destructive",
                });
                console.error("Error fetching posts:", error);
            }
        };

        fetchPosts();
    }, [page, filters, actualAuthorId, user, authorId, toast]);

    const handleFilterChange = (key: string, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        setPage(0);

        const newParams = new URLSearchParams(searchParams);
        if (value) {
            newParams.set(key, value);
        } else {
            newParams.delete(key);
        }
        setSearchParams(newParams);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setPage(0);
        const newParams = new URLSearchParams(searchParams);
        if (filters.q) {
            newParams.set("q", filters.q);
        } else {
            newParams.delete("q");
        }
        setSearchParams(newParams);
    };

    const loadMore = () => {
        setPage(prev => prev + 1);
    };

    if (authorId === "me" && !user) {
        return null;
    }

    return (
        <div className="min-h-screen bg-background">
            <Header />

            <main className="container mx-auto px-6 max-w-5xl pt-32 pb-16">
                <div className="mb-12 animate-fade-in-up" style={{ animationFillMode: 'both' }}>
                    <h1 className="font-display text-4xl md:text-5xl text-foreground mb-4 tracking-tight">
                        {authorId === "me" ? "My Posts" : "All Posts"}
                    </h1>
                    <p className="text-muted-foreground font-serif text-lg">
                        {authorId === "me"
                            ? "Manage and view your published works"
                            : "Explore our collection of writings"}
                    </p>
                </div>

                {/* Filters Section */}
                <div className="mb-8 space-y-4 animate-fade-in-up" style={{ animationDelay: '0.1s', animationFillMode: 'both' }}>
                    {/* Search */}
                    <form onSubmit={handleSearch} className="flex gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="Search posts..."
                                value={filters.q}
                                onChange={(e) => setFilters(prev => ({ ...prev, q: e.target.value }))}
                                className="pl-10"
                            />
                        </div>
                        <Button type="submit">Search</Button>
                    </form>

                    {/* Filter Controls */}
                    <div className="flex flex-wrap gap-3">
                        <div className="flex items-center gap-2">
                            <Filter className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Filters:</span>
                        </div>

                        <Select value={filters.type} onValueChange={(value) => handleFilterChange("type", value)}>
                            <SelectTrigger className="w-[140px]">
                                <SelectValue placeholder="Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                <SelectItem value="prose">Prose</SelectItem>
                                <SelectItem value="poetry">Poetry</SelectItem>
                                <SelectItem value="article">Article</SelectItem>
                                <SelectItem value="essay">Essay</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={filters.sort} onValueChange={(value) => handleFilterChange("sort", value)}>
                            <SelectTrigger className="w-[140px]">
                                <SelectValue placeholder="Sort by" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="createdAt">Date</SelectItem>
                                <SelectItem value="title">Title</SelectItem>
                                <SelectItem value="readTime">Read Time</SelectItem>
                                <SelectItem value="views">Views</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={filters.order} onValueChange={(value) => handleFilterChange("order", value)}>
                            <SelectTrigger className="w-[140px]">
                                <SelectValue placeholder="Order" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="desc">Descending</SelectItem>
                                <SelectItem value="asc">Ascending</SelectItem>
                            </SelectContent>
                        </Select>

                        {authorId === "me" && (
                            <Select value={filters.published} onValueChange={(value) => handleFilterChange("published", value)}>
                                <SelectTrigger className="w-[140px]">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="true">Published</SelectItem>
                                    <SelectItem value="false">Drafts</SelectItem>
                                    <SelectItem value="all">All</SelectItem>
                                </SelectContent>
                            </Select>
                        )}
                    </div>
                </div>

                {/* Posts List */}
                {state.error && (
                    <div className="text-center py-12">
                        <p className="text-red-500">{state.error}</p>
                    </div>
                )}

                {!state.error && state.posts.length === 0 && !state.loading && (
                    <div className="text-center py-12 animate-fade-in-up" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
                        <p className="text-muted-foreground font-serif text-lg">
                            {filters.q ? "No posts found matching your search." : "No posts found."}
                        </p>
                    </div>
                )}

                {state.posts.length > 0 && (
                    <div className="border-t border-border/30">
                        {state.posts.map((post) => (
                            <ArticleCard {...post} onDelete={() =>
                                setState(prev => ({
                                    ...prev,
                                    posts: prev.posts.filter(p => p.id !== post.id)
                                }))
                            } />
                        ))}
                    </div>
                )}

                {/* Load More */}
                {state.hasMore && state.posts.length > 0 && (
                    <div className="mt-12 text-center">
                        <Button
                            onClick={loadMore}
                            disabled={state.loading}
                            variant="outline"
                            size="lg"
                        >
                            {state.loading ? "Loading..." : "Load More"}
                        </Button>
                    </div>
                )}

                {state.loading && page === 0 && (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground">Loading posts...</p>
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}