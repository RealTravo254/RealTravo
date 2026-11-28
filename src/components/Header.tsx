import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Menu, X, Home, UserRound, Search, MessageCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useAuthModal } from "@/contexts/AuthModalContext";
import { supabase } from "@/integrations/supabase/client";
import { NavigationDrawer } from "./NavigationDrawer";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { NotificationBell } from "./NotificationBell";

const FOREST = "#1F4D3A";

// Change this if your profile page lives on a different route.
const PROFILE_PATH = "/profile";

const FONT_DISPLAY = "'Fraunces', ui-serif, Georgia, serif";
const FONT_BODY = "'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif";

const useInjectFonts = () => {
  useEffect(() => {
    const id = "adventure-detail-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,600&family=Inter:wght@400;500;600;700;800&display=swap";
    document.head.appendChild(link);
  }, []);
};

export interface HeaderProps {
  onSearchClick?: () => void;
  showSearchIcon?: boolean;
  className?: string;
  hideIcons?: boolean;
  __fromLayout?: boolean;
}

/**
 * White header on every main page (same as the app's ScreenHeader):
 * menu, logo, search icon (after scrolling, on the home page) and notification bell.
 * Height: 56px + the device's top safe area.
 */
export const Header = ({ showSearchIcon = true, className, __fromLayout }: HeaderProps) => {
  useInjectFonts();

  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { openAuthModal } = useAuthModal();
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [firstName, setFirstName] = useState<string>("");

  const isIndexPage = location.pathname === "/";

  useEffect(() => {
    const handleScroll = () => setHasScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!user) { setFirstName(""); return; }
      const { data, error } = await supabase
        .from("profiles").select("first_name, name").eq("id", user.id).maybeSingle();
      if (error) { console.error("Error fetching profile:", error.message); return; }
      if (data) setFirstName(data.first_name || (data.name ? data.name.split(" ")[0] : ""));
    };
    fetchUserProfile();
  }, [user]);

  if (!__fromLayout) return null;

  const iconBtn =
    "h-10 w-10 rounded-xl flex items-center justify-center text-foreground transition-all duration-200 active:scale-90 hover:bg-muted";

  const handleAccountClick = () => {
    setMenuOpen(false);
    if (user) navigate(PROFILE_PATH);
    else openAuthModal("login");
  };

  const goToExploreSearch = () => navigate("/explore", { state: { openSearch: true } });

  const NAV_ITEMS = [
    { to: "/", icon: <Home className="h-4 w-4" />, label: t("nav.home") },
    { to: "/messages", icon: <MessageCircle className="h-4 w-4" />, label: t("nav.messages", "Messages") },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[100] border-b border-border bg-white pt-[env(safe-area-inset-top,0px)] ${className || ""}`}
      style={{ fontFamily: FONT_BODY }}
    >
      {/* Dim backdrop while the menu is open — tap to close */}
      {menuOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 -z-10 cursor-default bg-black/35 backdrop-blur-[2px]"
        />
      )}

      <div className="container mx-auto flex h-14 max-w-7xl items-center justify-between px-3 md:px-8">
        {/* Left: menu + logo */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            className={iconBtn}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X className="h-6 w-6 stroke-[2.25]" /> : <Menu className="h-6 w-6 stroke-[2.25]" />}
          </button>

          <Link to="/" className="ml-1 flex items-center" aria-label="Real Travo home">
            <span
              className="text-xl"
              style={{ fontFamily: FONT_DISPLAY, fontStyle: "italic", fontWeight: 600, letterSpacing: "-0.01em", color: FOREST }}
            >
              Real Travo
            </span>
          </Link>
        </div>

        {/* Centre: desktop links */}
        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-foreground ${
                location.pathname === item.to ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Right: search (home, after scrolling) + bell + account */}
        <div className="flex items-center gap-1">
          {showSearchIcon && isIndexPage && (
            <button
              onClick={goToExploreSearch}
              className={`${iconBtn} transition-all duration-300 ${
                hasScrolled ? "scale-100 opacity-100" : "pointer-events-none scale-75 opacity-0"
              }`}
              aria-label="Search"
              tabIndex={hasScrolled ? 0 : -1}
            >
              <Search className="h-5 w-5" />
            </button>
          )}

          <div className="flex [&_button]:h-10 [&_button]:w-10 [&_button]:text-foreground [&_[data-radix-popper-content-wrapper]]:!max-w-[320px]">
            <NotificationBell />
          </div>

          <button
            type="button"
            onClick={handleAccountClick}
            aria-label="Profile"
            className="flex flex-col items-center gap-px px-1.5 text-foreground transition-transform active:scale-95"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-muted transition-colors hover:bg-muted/70">
              <UserRound className="h-4 w-4" />
            </span>
            <span className="max-w-[56px] truncate text-[9px] font-medium leading-none text-muted-foreground">
              {user ? firstName || t("nav.profile") : "Guest"}
            </span>
          </button>
        </div>
      </div>

      {/* Dropdown menu — opens right below the header */}
      <div className="pointer-events-none absolute left-0 right-0 top-full z-10" aria-hidden={!menuOpen}>
        <div className="container mx-auto max-w-7xl px-3 md:px-8">
          <div
            className="pointer-events-auto mt-1.5 w-full origin-top overflow-hidden rounded-3xl bg-white shadow-2xl md:max-w-[360px]"
            style={{
              opacity: menuOpen ? 1 : 0,
              transform: menuOpen ? "translateY(0) scale(1)" : "translateY(-10px) scale(0.98)",
              visibility: menuOpen ? "visible" : "hidden",
              transition: menuOpen
                ? "opacity .25s ease, transform .25s ease, visibility 0s"
                : "opacity .2s ease, transform .2s ease, visibility 0s linear .2s",
            }}
          >
            <NavigationDrawer onClose={() => setMenuOpen(false)} />
          </div>
        </div>
      </div>
    </header>
  );
};