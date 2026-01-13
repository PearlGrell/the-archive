import { appName } from "@/data/constants";

const Footer = () => {
  return (
    <footer className="border-t border-border/30 py-16 mt-24">
      <div className="container mx-auto px-6 max-w-4xl">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 text-sm text-muted-foreground">
          <p className="font-display text-foreground">{appName}</p>
          <p>© {new Date().getFullYear()}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
