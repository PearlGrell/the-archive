import { useState } from "react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import authBackground from "@/assets/auth-background.jpg";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Frontend-only: no backend connected
    console.log("Signup attempted with:", email, name);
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
        
        {/* Quote overlay */}
        <div className="absolute bottom-12 left-12 right-12 z-10">
          <blockquote className="font-display text-xl text-foreground/80 italic leading-relaxed">
            "A reader lives a thousand lives before he dies. The man who never reads lives only one."
          </blockquote>
          <cite className="block mt-4 text-muted-foreground font-serif text-sm">
            — George R.R. Martin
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
              Marginalia
            </h1>
          </Link>

          {/* Welcome text */}
          <div className="mb-10">
            <h2 className="font-display text-2xl text-foreground mb-3">
              Join the archive
            </h2>
            <p className="text-muted-foreground font-serif">
              Create an account to save your reading progress and notes.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm text-muted-foreground">
                Full name
              </Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="bg-card border-border/50 text-foreground placeholder:text-muted-foreground/50 h-12 font-serif focus:border-primary/50 transition-colors duration-500"
                required
              />
            </div>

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

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-sm text-muted-foreground">
                Confirm password
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-card border-border/50 text-foreground placeholder:text-muted-foreground/50 h-12 font-serif focus:border-primary/50 transition-colors duration-500"
                required
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-serif text-base transition-all duration-500"
              >
                Create account
              </Button>
            </div>
          </form>

          {/* Terms */}
          <p className="mt-6 text-xs text-muted-foreground/70 font-serif text-center leading-relaxed">
            By creating an account, you agree to our{" "}
            <Link to="/terms" className="underline underline-offset-2 hover:text-muted-foreground transition-colors duration-500">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="underline underline-offset-2 hover:text-muted-foreground transition-colors duration-500">
              Privacy Policy
            </Link>
          </p>

          {/* Sign in link */}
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
