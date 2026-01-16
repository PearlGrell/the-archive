import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import authBackground from "@/assets/auth-background.jpg";
import { appName } from "@/constants";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import api from "@/helpers/api_client";
import { ForgotFormData, forgotPasswordFormSchema } from "@/helpers/validator";



const ForgotPassword = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const { toast } = useToast();
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        setValue,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ForgotFormData>({
        resolver: zodResolver(forgotPasswordFormSchema),
        mode: "onBlur",
        defaultValues: {
            email: "",
            recoveryToken: "",
            password: "",
            confirmPassword: "",
        },
    });

    const [fileName, setFileName] = useState<string | null>(null);

    const handleFileChange = async (file?: File) => {
        if (!file) return;
        setFileName(file.name);

        try {
            const text = await file.text();
            const extracted = text.trim();

            setValue("recoveryToken", extracted, { shouldValidate: true, shouldDirty: true });
            toast({ title: "File loaded", description: `Recovery code loaded from ${file.name}` });
        } catch (err) {
            toast({ title: "File error", description: "Could not read the provided file." });
        }
    };

    const onSubmit = async (data: ForgotFormData) => {
        try {
            const res = await api.post("/auth/forgot-password", {
                email: data.email.trim(),
                recoveryToken: data.recoveryToken.trim(),
                password: data.password,
            });

            toast({ title: "Password reset", description: "Your password has been updated." });

            if (res.data.recoveryFile) {
                const { name, data, mime } = res.data.recoveryFile;
                const link = document.createElement("a");
                link.href = `data:${mime};base64,${data}`;
                link.download = name;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }

            reset();
            navigate("/login");
        } catch (err) {
            toast({ title: "Reset failed", description: err?.response?.data?.message || "An unexpected error occurred." });
        }
    };

    return (
        <div className="min-h-screen bg-background flex">
            <div className="hidden lg:block lg:w-1/2 relative">
                <img
                    src={authBackground}
                    alt="Atmospheric study with books"
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-background/80" />
                <div className="absolute inset-0 bg-background/20" />

                <div className="absolute bottom-12 left-12 right-12 z-10">
                    <blockquote className="font-display text-xl text-foreground/80 italic leading-relaxed">
                        "Sometimes the only way the middle of the story makes sense is in light of the ending."
                    </blockquote>
                    <cite className="block mt-4 text-muted-foreground font-serif text-sm">— an old book</cite>
                </div>
            </div>

            <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12">
                <div
                    className="w-full max-w-md animate-fade-in-up"
                    style={{ animationFillMode: 'both' }}
                >
                    <Link to="/" className="block mb-12">
                        <h1 className="font-display text-3xl text-foreground tracking-wide">{appName}</h1>
                    </Link>

                    <div className="mb-10">
                        <h2 className="font-display text-2xl text-foreground mb-3">Recover account</h2>
                        <p className="text-muted-foreground font-serif">Upload a recovery file or paste your recovery code, then set a new password.</p>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="recoveryFile" className="text-sm text-muted-foreground">Recovery file</Label>
                            <input
                                id="recoveryFile"
                                type="file"
                                accept=".dat,application/octet-stream"
                                onChange={(e) => handleFileChange(e.target.files?.[0])}
                                className="block w-full"
                            />
                            {fileName && <p className="text-sm text-muted-foreground mt-1">Loaded: {fileName}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-sm text-muted-foreground">Email</Label>
                            <Input
                                id="email"
                                type="text"
                                {...register("email")}
                                aria-invalid={!!errors.email}
                                aria-describedby={errors.email ? "email-error" : undefined}
                                className="bg-card border-border/50 text-foreground placeholder:text-muted-foreground/50 h-12 font-serif focus:border-primary/50 transition-colors duration-500"
                            />
                            {errors.email && <p id="email-error" className="text-sm text-destructive mt-1">{String(errors.email.message)}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="recoveryCode" className="text-sm text-muted-foreground">Recovery code</Label>
                            <Input
                                id="recoveryCode"
                                type="text"
                                {...register("recoveryToken")}
                                placeholder="Paste or load your recovery code"
                                aria-invalid={!!errors.recoveryToken}
                                aria-describedby={errors.recoveryToken ? "recoveryToken-error" : undefined}
                                className="bg-card border-border/50 text-foreground placeholder:text-muted-foreground/50 h-12 font-serif focus:border-primary/50 transition-colors duration-500"
                            />
                            {errors.recoveryToken && <p id="recoveryToken-error" className="text-sm text-destructive mt-1">{String(errors.recoveryToken.message)}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-sm text-muted-foreground">New password</Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    {...register("password")}
                                    placeholder="••••••••"
                                    autoComplete="new-password"
                                    aria-invalid={!!errors.password}
                                    aria-describedby={errors.password ? "password-error" : undefined}
                                    className="bg-card border-border/50 text-foreground placeholder:text-muted-foreground/50 h-12 font-serif focus:border-primary/50 transition-colors duration-500 pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            {errors.password && <p id="password-error" className="text-sm text-destructive mt-1">{String(errors.password.message)}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword" className="text-sm text-muted-foreground">Confirm password</Label>
                            <div className="relative">
                                <Input
                                    id="confirmPassword"
                                    type={showConfirmPassword ? "text" : "password"}
                                    {...register("confirmPassword")}
                                    placeholder="••••••••"
                                    autoComplete="new-password"
                                    aria-invalid={!!errors.confirmPassword}
                                    aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
                                    className="bg-card border-border/50 text-foreground placeholder:text-muted-foreground/50 h-12 font-serif focus:border-primary/50 transition-colors duration-500 pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                                >
                                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            {errors.confirmPassword && <p id="confirmPassword-error" className="text-sm text-destructive mt-1">{String(errors.confirmPassword.message)}</p>}
                        </div>

                        <div className="pt-2">
                            <Button type="submit" disabled={isSubmitting} className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-serif text-base transition-all duration-500">
                                {isSubmitting ? "Updating…" : "Update password"}
                            </Button>
                        </div>
                    </form>

                    <p className="mt-8 text-center text-muted-foreground font-serif">Remembered your password?{" "}
                        <Link to="/login" className="text-foreground hover:text-primary transition-colors duration-500 underline underline-offset-4">Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
