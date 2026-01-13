import { useState } from "react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import authBackground from "@/assets/auth-background.jpg";
import { appName } from "@/data/constants";

const Signup = () => {
  const [penName, setPenName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Signup attempted with:", email, name);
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

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm text-muted-foreground">
                Pen name
              </Label>
              <Input
                id="penname"
                type="text"
                value={penName}
                onChange={(e) => setPenName(e.target.value)}
                placeholder="Your pen name"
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
