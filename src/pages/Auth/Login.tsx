import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import authBackground from "@/assets/auth-background.jpg";
import { appName } from "@/constants";
import { useForm } from "react-hook-form";
import { LoginFormData, loginFormSchema } from "@/helpers/validator";
import { useToast } from "@/hooks/use-toast";
import useUserStore from "@/stores/user.store";
import { zodResolver } from "@hookform/resolvers/zod";
import api from "@/helpers/api_client";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);

  const { toast } = useToast();
  const navigate = useNavigate();
  const { setUser } = useUserStore();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginFormSchema),
    mode: "onBlur",
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const res = await api.post("/auth/login", {
        email: data.email,
        password: data.password,
        rememberMe: data.rememberMe,
      });
      if (res.status === 200) {
        localStorage.setItem("accessToken", res.data.accessToken);
        toast({
          title: "Login successful",
          description: "You have been logged in successfully.",
          variant: "default",
        });
        setUser(res.data.user);
        navigate("/");
      }
    } catch (error) {
      toast({
        title: "Login failed",
        description: error.response?.data?.message || "An error occurred during login. Please try again.",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left side - Image */}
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
            "In three words I can sum up everything I've learned about life: it goes on."
          </blockquote>
          <cite className="block mt-4 text-muted-foreground font-serif text-sm">
            — Robert Frost
          </cite>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12">
        <div
          className="w-full max-w-md animate-fade-in-up"
          style={{ animationFillMode: 'both' }}
        >
          {/* Logo */}
          <Link to="/" className="block mb-12">
            <h1 className="font-display text-3xl text-foreground tracking-wide">
              {appName}
            </h1>
          </Link>

          {/* Welcome text */}
          <div className="mb-10">
            <h2 className="font-display text-2xl text-foreground mb-3">
              Welcome back
            </h2>
            <p className="text-muted-foreground font-serif">
              Enter your credentials to continue your journey.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm text-muted-foreground">
                Email address
              </Label>
              <Input
                id="email"
                type="email"
                {...register("email")}
                aria-invalid={errors.email ? "true" : "false"}
                aria-describedby={errors.email ? "email-error" : undefined}
                placeholder="reader@example.com"
                className="bg-card border-border/50 text-foreground placeholder:text-muted-foreground/50 h-12 font-serif focus:border-primary/50 transition-colors duration-500"
                required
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
                  aria-invalid={errors.password ? "true" : "false"}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  className="bg-card border-border/50 text-foreground placeholder:text-muted-foreground/50 h-12 font-serif focus:border-primary/50 transition-colors duration-500 pr-10"
                  required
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

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  {...register("rememberMe")}
                  className="rounded border-border bg-card text-primary focus:ring-primary/50"
                />
                <span className="font-serif">Remember me</span>
              </label>
              <Link
                to="/forgot-password"
                className="text-muted-foreground hover:text-foreground transition-colors duration-500 font-serif"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-serif text-base transition-all duration-500"
            >
              Sign in
            </Button>
          </form>

          {/* Sign up link */}
          <p className="mt-8 text-center text-muted-foreground font-serif">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="text-foreground hover:text-primary transition-colors duration-500 underline underline-offset-4"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
