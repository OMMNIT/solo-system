import { Link } from "react-router-dom";
import Button from "../ui/Button";

const Navbar = () => {
  return (
    <header className="fixed top-0 left-0 z-50 w-full border-b border-white/10 bg-black/30 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <h1 className="text-3xl font-black text-purple-500">
          Solo System
        </h1>

        <nav className="hidden gap-8 text-gray-300 md:flex">
          <a href="#">Features</a>
          <a href="#">Rankings</a>
          <a href="#">About</a>
        </nav>

        <Link to="/login">
          <Button>Login</Button>
        </Link>
      </div>
    </header>
  );
};

export default Navbar;