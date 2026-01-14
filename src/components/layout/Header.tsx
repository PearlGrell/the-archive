import { appName } from "@/constants";
import useUserStore from "@/stores/user.store";
import { Link, useNavigate } from "react-router-dom";

const Header = () => {
  const { user } = useUserStore();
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
          <Link to="/posts" className="text-muted-foreground hover:text-foreground transition-colors duration-500">
            Posts
          </Link>
          {
            user && (
              <Link
                to="/post/new"
                className="text-muted-foreground hover:text-foreground transition-colors duration-500"
              >
                Create
              </Link>
            )
          }
          <Link
            to="/about"
            className="text-muted-foreground hover:text-foreground transition-colors duration-500"
          >
            About
          </Link>
          {user ? (
            <ProfileMark penname={user.penname} />
          ) : (
            <Link
              to="/login"
              className="text-foreground hover:text-primary transition-colors duration-500 border border-border/50 px-4 py-1.5 hover:border-primary/50"
            >
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
};

const ProfileMark = ({ penname }: { penname: string }) => {
  const navigate = useNavigate();

  const initials = penname
    .split("_")
    .map((part) => part.replace(/[^A-Za-z]/g, "").charAt(0).toUpperCase())
    .join("")
    .slice(0, 2);

  return (
    <div
      onClick={() => navigate(`/me`)}
      className="group flex items-center justify-centercursor-pointer"
    >
      <div
        className="
          w-11 h-11
          flex items-center justify-center
          border border-border/40
          bg-background/60
          text-[#B89A4F]
          font-display italic
          text-lg
          tracking-[0.25em]
          leading-none
          select-none
          transition-colors duration-300
          group-hover:border-border/60
        "
      >
        {initials}
      </div>
    </div>
  );
};

export default Header;
