import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import authBackground from "@/assets/auth-background.jpg";
import { appName } from "@/constants";
import { useToast } from "@/hooks/use-toast";
import api from "@/helpers/api_client";
import { SignupFormData, signupFormSchema } from "@/helpers/validator";
import useUserStore from "@/stores/user.store";

const Signup = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupFormSchema),
    mode: "onBlur",
    defaultValues: {
      penname: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const { toast } = useToast();
  const navigate = useNavigate();
  const { setUser } = useUserStore();

  const onSubmit = async (data) => {
    try {
      const res = await api.post("/auth/signup", {
        penname: data.penname,
        email: data.email,
        password: data.password,
        rememberMe: true,
      });
      if (res.status === 201) {
        localStorage.setItem("accessToken", res.data.accessToken);

        toast({
          title: "Account created",
          description: "Your account has been created successfully. You can now log in.",
          variant: "default",
        });

        const recoveryFile = res.data.recoveryFile;
        const blob = new Blob([atob(recoveryFile.data)], { type: recoveryFile.mime });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = recoveryFile.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        setUser({
          id: res.data.user.id,
          penname: res.data.user.penname,
          email: res.data.user.email,
        });
        navigate("/");
      }
    } catch (error) {
      toast({
        title: "Signup failed",
        description: error.response?.data?.message || "An error occurred during signup. Please try again.",
        variant: "destructive",
      });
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
            "A reader lives a thousand lives before he dies. The man who never reads lives only one."
          </blockquote>
          <cite className="block mt-4 text-muted-foreground font-serif text-sm">
            — George R.R. Martin
          </cite>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12">
        <div
          className="w-full max-w-md animate-fade-in-up"
          style={{ animationFillMode: 'both' }}
        >
          <Link to="/" className="block mb-12">
            <h1 className="font-display text-3xl text-foreground tracking-wide">
              {appName}
            </h1>
          </Link>

          <div className="mb-10">
            <h2 className="font-display text-2xl text-foreground mb-3">
              Join the society
            </h2>
            <p className="text-muted-foreground font-serif">
              Create an account to start your journey with us.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="penname" className="text-sm text-muted-foreground">
                Pen name
              </Label>
              <Input
                id="penname"
                type="text"
                {...register("penname")}
                placeholder="Your pen name"
                aria-invalid={!!errors.penname}
                aria-describedby={errors.penname ? "penname-error" : undefined}
                className="bg-card border-border/50 text-foreground placeholder:text-muted-foreground/50 h-12 font-serif focus:border-primary/50 transition-colors duration-500"
              />
              {errors.penname && (
                <p id="penname-error" className="text-sm text-destructive mt-1">{String(errors.penname.message)}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm text-muted-foreground">
                Email address
              </Label>
              <Input
                id="email"
                type="email"
                {...register("email")}
                placeholder="reader@example.com"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                className="bg-card border-border/50 text-foreground placeholder:text-muted-foreground/50 h-12 font-serif focus:border-primary/50 transition-colors duration-500"
              />
              {errors.email && (
                <p id="email-error" className="text-sm text-destructive mt-1">{String(errors.email.message)}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm text-muted-foreground">
                Password
              </Label>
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
              {errors.password && (
                <p id="password-error" className="text-sm text-destructive mt-1">{String(errors.password.message)}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-sm text-muted-foreground">
                Confirm password
              </Label>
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
              {errors.confirmPassword && (
                <p id="confirmPassword-error" className="text-sm text-destructive mt-1">{String(errors.confirmPassword.message)}</p>
              )}
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-serif text-base transition-all duration-500"
              >
                {isSubmitting ? "Creating…" : "Create account"}
              </Button>
            </div>
          </form>

          <p className="mt-8 text-center text-muted-foreground font-serif">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-foreground hover:text-primary transition-colors duration-500 underline underline-offset-4"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
