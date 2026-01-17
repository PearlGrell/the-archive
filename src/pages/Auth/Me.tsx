import { useEffect, useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import useUserStore from "@/stores/user.store";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ArticleCard from "@/components/blog/ArticleCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import api from "@/helpers/api_client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { LogOut, Trash2 } from "lucide-react";
import { PostMeta } from "@/types";

const pennameSchema = z.object({
    penname: z
        .string()
        .min(3, "Pen name must be at least 3 characters")
        .max(30, "Pen name must be at most 30 characters")
        .regex(/^[a-z0-9_.]+$/, "Pen name can only contain lowercase letters, numbers, underscores, and periods"),
});

const emailSchema = z.object({
    email: z.string().email("Invalid email address").transform((s) => s.toLowerCase().trim()),
});

const passwordSchema = z
    .object({
        currentPassword: z.string().min(1, "Current password is required"),
        newPassword: z
            .string()
            .min(8, "Password must be at least 8 characters")
            .max(100, "Password must be at most 100 characters")
            .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, "Password must contain letters and numbers"),
        confirmPassword: z.string(),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

type PennameFormData = z.infer<typeof pennameSchema>;
type EmailFormData = z.infer<typeof emailSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

const Me = () => {
    const { user, setUser, clearUser } = useUserStore();
    const { toast } = useToast();
    const navigate = useNavigate();
    const [activeSection, setActiveSection] = useState<"penname" | "email" | "password" | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [articles, setArticles] = useState<PostMeta[]>([]);
    const [localDrafts, setLocalDrafts] = useState([]);
    const LOCAL_DRAFTS_KEY = "the-quiet-archive.localDrafts";

    const pennameForm = useForm<PennameFormData>({
        resolver: zodResolver(pennameSchema),
        defaultValues: { penname: user?.penname || "" },
    });

    const emailForm = useForm<EmailFormData>({
        resolver: zodResolver(emailSchema),
        defaultValues: { email: user?.email || "" },
    });

    const passwordForm = useForm<PasswordFormData>({
        resolver: zodResolver(passwordSchema),
        defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
    });

    const onUpdatePenname = async (data: PennameFormData) => {
        try {
            const res = await api.put("/auth/update", { penname: data.penname.trim() });
            if (res.status === 200) {
                setUser({ ...user!, penname: data.penname.trim() });
                toast({ title: "Updated", description: "Your pen name has been updated." });
                setActiveSection(null);
            }
        } catch (err) {
            toast({ title: "Update failed", description: err?.response?.data?.message || "Could not update pen name." });
        }
    };

    const onUpdateEmail = async (data: EmailFormData) => {
        try {
            const res = await api.put("/auth/update", { email: data.email });
            if (res.status === 200) {
                setUser({ ...user!, email: data.email });
                toast({ title: "Updated", description: "Your email has been updated." });
                setActiveSection(null);
            }
        } catch (err) {
            toast({ title: "Update failed", description: err?.response?.data?.message || "Could not update email." });
        }
    };

    const onUpdatePassword = async (data: PasswordFormData) => {
        try {
            await api.put("/auth/change-password", {
                currentPassword: data.currentPassword,
                newPassword: data.newPassword,
            });
            toast({ title: "Updated", description: "Your password has been changed." });
            passwordForm.reset();
            setActiveSection(null);
        } catch (err) {
            toast({ title: "Update failed", description: err?.response?.data?.message || "Could not change password." });
        }
    };

    const handleLogout = async () => {
        try {
            await api.get("/auth/logout");
            clearUser();
            localStorage.removeItem("accessToken");
            toast({ title: "Logged out", description: "You have been logged out successfully." });
            navigate("/");
        } catch (err) {
            toast({ title: "Logout failed", description: "Could not log out. Please try again." });
        }
    };

    const handleDeleteAccount = async () => {
        setIsDeleting(true);
        try {
            await api.delete("/auth/delete");
            clearUser();
            localStorage.removeItem("accessToken");
            toast({ title: "Account deleted", description: "Your account has been permanently deleted." });
            navigate("/");
        } catch (err) {
            toast({ title: "Delete failed", description: err?.response?.data?.message || "Could not delete account." });
        } finally {
            setIsDeleting(false);
        }
    };

    useEffect(() => {
        const fetchUserArticles = async () => {
            try {
                const response = await api.get(`/posts?authorId=${user?.id}&sort=createdAt&order=desc&limit=3`);
                setArticles(response.data.data);
            } catch (error) {
                console.error("Error fetching user articles:", error);
            }
        };
        fetchUserArticles();

        const loadLocalDrafts = () => {
            try {
                const arr = JSON.parse(localStorage.getItem(LOCAL_DRAFTS_KEY) || "[]");
                // show newest first
                setLocalDrafts((arr).slice().reverse());
            } catch (e) {
                console.error("Failed to load local drafts", e);
            }
        };

        loadLocalDrafts();

        const handler = (e: StorageEvent) => {
            if (e.key === LOCAL_DRAFTS_KEY) loadLocalDrafts();
        };
        window.addEventListener("storage", handler);
        return () => window.removeEventListener("storage", handler);
    }, [user?.id]);

    return (
        <div className="min-h-screen bg-background">
            <Header />
            
            <section className="relative pt-32 pb-16 border-b border-border/30">
                <div className="container mx-auto px-6 max-w-3xl">
                    <div className="animate-fade-in-up-slow" style={{ animationFillMode: "both" }}>
                        <h1 className="font-display text-4xl md:text-5xl text-foreground mb-4 tracking-tight">Your Archive</h1>
                        <p className="font-serif text-lg text-muted-foreground leading-relaxed">
                            Manage your presence in the archive. Update your pen name, email, or password.
                        </p>
                    </div>
                </div>
            </section>
            
            <main className="container mx-auto px-6 max-w-3xl py-16">
                <div className="space-y-8">
                    <Card className="border-border/50">
                        <CardHeader>
                            <CardTitle className="font-display text-2xl">Pen Name</CardTitle>
                            <CardDescription className="font-serif">Your literary identity in the archive</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {activeSection === "penname" ? (
                                <form onSubmit={pennameForm.handleSubmit(onUpdatePenname)} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="penname" className="text-sm text-muted-foreground">
                                            New pen name
                                        </Label>
                                        <Input
                                            id="penname"
                                            {...pennameForm.register("penname")}
                                            aria-invalid={!!pennameForm.formState.errors.penname}
                                            aria-describedby={pennameForm.formState.errors.penname ? "penname-error" : undefined}
                                            className="font-serif h-12"
                                        />
                                        {pennameForm.formState.errors.penname && (
                                            <p id="penname-error" className="text-sm text-destructive">
                                                {String(pennameForm.formState.errors.penname.message)}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex gap-3">
                                        <Button type="submit" disabled={pennameForm.formState.isSubmitting} className="font-serif">
                                            {pennameForm.formState.isSubmitting ? "Saving…" : "Save"}
                                        </Button>
                                        <Button type="button" variant="outline" onClick={() => setActiveSection(null)} className="font-serif">
                                            Cancel
                                        </Button>
                                    </div>
                                </form>
                            ) : (
                                <div className="flex items-center justify-between">
                                    <p className="font-serif text-lg text-foreground">{user?.penname}</p>
                                    <Button variant="ghost" onClick={() => setActiveSection("penname")} className="font-serif">
                                        Change
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                    
                    <Card className="border-border/50">
                        <CardHeader>
                            <CardTitle className="font-display text-2xl">Email Address</CardTitle>
                            <CardDescription className="font-serif">Your contact for correspondence</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {activeSection === "email" ? (
                                <form onSubmit={emailForm.handleSubmit(onUpdateEmail)} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="email" className="text-sm text-muted-foreground">
                                            New email address
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            {...emailForm.register("email")}
                                            aria-invalid={!!emailForm.formState.errors.email}
                                            aria-describedby={emailForm.formState.errors.email ? "email-error" : undefined}
                                            className="font-serif h-12"
                                        />
                                        {emailForm.formState.errors.email && (
                                            <p id="email-error" className="text-sm text-destructive">
                                                {String(emailForm.formState.errors.email.message)}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex gap-3">
                                        <Button type="submit" disabled={emailForm.formState.isSubmitting} className="font-serif">
                                            {emailForm.formState.isSubmitting ? "Saving…" : "Save"}
                                        </Button>
                                        <Button type="button" variant="outline" onClick={() => setActiveSection(null)} className="font-serif">
                                            Cancel
                                        </Button>
                                    </div>
                                </form>
                            ) : (
                                <div className="flex items-center justify-between">
                                    <p className="font-serif text-lg text-foreground">{user?.email}</p>
                                    <Button variant="ghost" onClick={() => setActiveSection("email")} className="font-serif">
                                        Change
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                    
                    <Card className="border-border/50">
                        <CardHeader>
                            <CardTitle className="font-display text-2xl">Password</CardTitle>
                            <CardDescription className="font-serif">Update your account security</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {activeSection === "password" ? (
                                <form onSubmit={passwordForm.handleSubmit(onUpdatePassword)} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="currentPassword" className="text-sm text-muted-foreground">
                                            Current password
                                        </Label>
                                        <Input
                                            id="currentPassword"
                                            type="password"
                                            {...passwordForm.register("currentPassword")}
                                            aria-invalid={!!passwordForm.formState.errors.currentPassword}
                                            aria-describedby={passwordForm.formState.errors.currentPassword ? "currentPassword-error" : undefined}
                                            className="font-serif h-12"
                                        />
                                        {passwordForm.formState.errors.currentPassword && (
                                            <p id="currentPassword-error" className="text-sm text-destructive">
                                                {String(passwordForm.formState.errors.currentPassword.message)}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="newPassword" className="text-sm text-muted-foreground">
                                            New password
                                        </Label>
                                        <Input
                                            id="newPassword"
                                            type="password"
                                            {...passwordForm.register("newPassword")}
                                            aria-invalid={!!passwordForm.formState.errors.newPassword}
                                            aria-describedby={passwordForm.formState.errors.newPassword ? "newPassword-error" : undefined}
                                            className="font-serif h-12"
                                        />
                                        {passwordForm.formState.errors.newPassword && (
                                            <p id="newPassword-error" className="text-sm text-destructive">
                                                {String(passwordForm.formState.errors.newPassword.message)}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="confirmPassword" className="text-sm text-muted-foreground">
                                            Confirm new password
                                        </Label>
                                        <Input
                                            id="confirmPassword"
                                            type="password"
                                            {...passwordForm.register("confirmPassword")}
                                            aria-invalid={!!passwordForm.formState.errors.confirmPassword}
                                            aria-describedby={passwordForm.formState.errors.confirmPassword ? "confirmPassword-error" : undefined}
                                            className="font-serif h-12"
                                        />
                                        {passwordForm.formState.errors.confirmPassword && (
                                            <p id="confirmPassword-error" className="text-sm text-destructive">
                                                {String(passwordForm.formState.errors.confirmPassword.message)}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex gap-3">
                                        <Button type="submit" disabled={passwordForm.formState.isSubmitting} className="font-serif">
                                            {passwordForm.formState.isSubmitting ? "Updating…" : "Update password"}
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => {
                                                passwordForm.reset();
                                                setActiveSection(null);
                                            }}
                                            className="font-serif"
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </form>
                            ) : (
                                <div className="flex items-center justify-between">
                                    <p className="font-serif text-muted-foreground">••••••••••••</p>
                                    <Button variant="ghost" onClick={() => setActiveSection("password")} className="font-serif">
                                        Change
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                    
                    <Card className="border-destructive/50 mt-12">
                        <CardHeader>
                            <CardTitle className="font-display text-2xl text-destructive">Danger Zone</CardTitle>
                            <CardDescription className="font-serif">Irreversible actions</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between p-4 border border-border/50 rounded-md">
                                <div>
                                    <p className="font-serif text-foreground font-medium">Logout</p>
                                    <p className="text-sm text-muted-foreground">Sign out of your account</p>
                                </div>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="outline" className="font-serif">
                                            <LogOut className="w-4 h-4 mr-2" />
                                            Logout
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle className="font-display">Confirm Logout</AlertDialogTitle>
                                            <AlertDialogDescription className="font-serif">
                                                Are you sure you want to logout? You'll need to sign in again to access your account.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel className="font-serif">Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={handleLogout} className="font-serif">
                                                Logout
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>

                            <div className="flex items-center justify-between p-4 border border-destructive/50 rounded-md bg-destructive/5">
                                <div>
                                    <p className="font-serif text-foreground font-medium">Delete Account</p>
                                    <p className="text-sm text-muted-foreground">Permanently delete your account and all your data</p>
                                </div>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="destructive" className="font-serif">
                                            <Trash2 className="w-4 h-4 mr-2" />
                                            Delete
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle className="font-display text-destructive">Delete Account</AlertDialogTitle>
                                            <AlertDialogDescription className="font-serif">
                                                This action cannot be undone. This will permanently delete your account, all your posts, and remove all your data from our servers.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel className="font-serif">Cancel</AlertDialogCancel>
                                            <AlertDialogAction
                                                onClick={handleDeleteAccount}
                                                disabled={isDeleting}
                                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-serif"
                                            >
                                                {isDeleting ? "Deleting..." : "Delete Account"}
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                        </CardContent>
                    </Card>
                </div>
                
                <div className="mt-24">
                    <Separator className="mb-12" />
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground tracking-widest uppercase">Your Writings</p>
                        <Link to="/posts?authorId=me">
                            <Button variant="link" className="font-serif">
                                View all
                            </Button>
                        </Link>
                    </div>
                    {articles.length > 0 && <div>
                        {articles.slice(0, 3).map((article, index) => (
                            <div
                                key={article.slug}
                                className="animate-fade-in-up"
                                style={{ animationDelay: `${0.1 + index * 0.1}s`, animationFillMode: "both" }}
                            >
                                <ArticleCard {...article} onDelete={()=>{
                                    setArticles(prev => prev.filter(a => a.id !== article.id));
                                }}/>
                            </div>
                        ))}
                        {
                            articles.length > 3 && <div className="mt-8 text-center">
                                <Button variant="link" className="font-serif">
                                    View all your writings
                                </Button>
                            </div>
                        }
                    </div>}
                    {articles.length === 0 && <Card className="border-border/50">
                        <CardContent>
                            <p className="font-serif text-foreground text-center">You haven't published any writings yet.</p>
                        </CardContent>
                    </Card>}

                <div className="mt-8">
                    <Card className="border-border/50">
                        <CardHeader>
                            <CardTitle className="font-display text-2xl">Local Drafts</CardTitle>
                            <CardDescription className="font-serif">Drafts saved in your browser (autosaved and manual).</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {localDrafts.length === 0 ? (
                                <p className="text-muted-foreground">No local drafts found.</p>
                            ) : (
                                <div className="space-y-3">
                                    {localDrafts.map((d) => (
                                        <div key={d.id} className="flex items-center justify-between p-3 border border-border/30 rounded-md">
                                            <div className="flex-1">
                                                <p className="font-semibold font-serif">{d.title || "Untitled"} {d.isAutosave && <span className="text-xs text-muted-foreground ml-2">(Autosave)</span>}</p>
                                                <p className="text-xs text-muted-foreground">Saved {new Date(d.savedAt).toLocaleString()}</p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <Button variant="ghost" onClick={() => navigate(`/post/new?localDraft=${encodeURIComponent(d.id)}`)} className="font-serif">Open</Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="destructive" className="font-serif"><Trash2 className="w-4 h-4 mr-2"/>Delete</Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle className="font-display text-destructive">Delete local draft</AlertDialogTitle>
                                                            <AlertDialogDescription className="font-serif">This will remove the draft from your browser. This action cannot be undone.</AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel className="font-serif">Cancel</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => {
                                                                try {
                                                                    const arr = JSON.parse(localStorage.getItem(LOCAL_DRAFTS_KEY) || "[]");
                                                                    const filtered = (arr).filter(x => x.id !== d.id);
                                                                    localStorage.setItem(LOCAL_DRAFTS_KEY, JSON.stringify(filtered));
                                                                    setLocalDrafts(filtered.slice().reverse());
                                                                    toast({ title: "Deleted", description: "Draft removed from local storage." });
                                                                } catch (e) {
                                                                    console.error(e);
                                                                    toast({ title: "Delete failed", description: "Could not delete the draft.", variant: "destructive" });
                                                                }
                                                            }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-serif">Delete</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Me;