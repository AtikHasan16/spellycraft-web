import { Link } from "react-router";

function Logo({ tagline = "" }) {
  return (
    <Link
      to="/"
      aria-label="SpellyCraft home"
      className="inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg text-body-dark"
    >
      <img
        src="/logo192.png"
        alt=""
        width="40"
        height="40"
        className="h-10 w-10 rounded-xl shadow-2xs"
      />
      <span className="leading-tight">
        <span className="font-logo block text-lg sm:text-xl tracking-tight">
          SpellyCraft<span className="text-plum">.</span>
        </span>
        {tagline && (
          <span className="hidden sm:block text-xs font-medium text-body-dark/75 whitespace-nowrap">
            {tagline}
          </span>
        )}
      </span>
    </Link>
  );
}

export default Logo;
