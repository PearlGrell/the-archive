import { useState } from "react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import authBackground from "@/assets/auth-background.jpg";
import { appName } from "@/data/constants";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Login attempted with:", email);
  };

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
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm text-muted-foreground">
                Email address
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="reader@example.com"
                className="bg-card border-border/50 text-foreground placeholder:text-muted-foreground/50 h-12 font-serif focus:border-primary/50 transition-colors duration-500"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm text-muted-foreground">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-card border-border/50 text-foreground placeholder:text-muted-foreground/50 h-12 font-serif focus:border-primary/50 transition-colors duration-500"
                required
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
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

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border/30" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-background text-muted-foreground font-serif">
                or continue with
              </span>
            </div>
          </div>

          {/* Social login placeholder */}
          <Button
            type="button"
            variant="outline"
            className="w-full h-12 border-border/50 text-foreground hover:bg-card hover:text-foreground font-serif transition-all duration-500"
          >
            Continue with Google
          </Button>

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
