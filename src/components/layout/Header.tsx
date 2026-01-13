import { appName } from "@/data/constants";
import { Link } from "react-router-dom";

const Header = () => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border/30">
      <nav className="container mx-auto px-6 py-6 flex items-center justify-between max-w-4xl">
        <Link 
          to="/" 
          className="font-display text-xl tracking-wide text-foreground hover-subtle"
        >
          {appName}
        </Link>
        
        <div className="flex items-center gap-8 text-sm">
          <Link 
            to="/" 
            className="text-muted-foreground hover:text-foreground transition-colors duration-500"
          >
            Essays
          </Link>
          <Link 
            to="/about" 
            className="text-muted-foreground hover:text-foreground transition-colors duration-500"
          >
            About
          </Link>
          <Link 
            to="/login" 
            className="text-foreground hover:text-primary transition-colors duration-500 border border-border/50 px-4 py-1.5 hover:border-primary/50"
          >
            Sign in
          </Link>
        </div>
      </nav>
    </header>
  );
};

export default Header;
