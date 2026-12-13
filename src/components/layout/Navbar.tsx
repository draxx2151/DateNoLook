import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, GraduationCap, ArrowRight } from "lucide-react";
import { campusConfig } from "../../config/campus";
import { appRoutes, primaryNavItems } from "../../config/navigation";
import { BrandMark } from "../ui/BrandMark";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const handleNavClick = (to: string) => {
    setMobileOpen(false);
    if (to.startsWith("/#")) {
      const hash = to.slice(1);
      if (location.pathname !== "/") {
        navigate(`/${hash}`);
      } else {
        const el = document.querySelector(hash);
        el?.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "glass-panel border-b border-ink-200/70 shadow-[0_6px_28px_-14px_rgba(117,79,184,0.14)]"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <Container>
        <nav
          className="flex h-18 items-center justify-between gap-4"
          aria-label="Primary navigation"
        >
          <div className="flex items-center gap-4">
            <BrandMark campusShortName={campusConfig.shortName} showTagline />
            <div className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-lavender-200/80 bg-lavender-50/80 px-3 py-1 text-xs font-medium text-lavender-700 whitespace-nowrap">
              <GraduationCap className="h-3.5 w-3.5 text-lavender-600" />
              <span>@{campusConfig.emailDomain}</span>
            </div>
          </div>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {primaryNavItems.map((item) => {
              const isHash = item.to.startsWith("/#");
              const isActive =
                !isHash &&
                location.pathname === item.to &&
                !location.hash;

              return isHash ? (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => handleNavClick(item.to)}
                  className="cursor-pointer whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-lavender-50/90 hover:text-lavender-700"
                >
                  {item.label}
                </button>
              ) : (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-lavender-100/80 text-lavender-700"
                      : "text-ink-700 hover:bg-lavender-50/90 hover:text-lavender-700"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex shrink-0 items-center gap-2 whitespace-nowrap">
            <Button to={appRoutes.discover} variant="ghost" size="sm" className="whitespace-nowrap">
              Discover
            </Button>
            <Button to={appRoutes.matches} variant="ghost" size="sm" className="whitespace-nowrap">
              Matches
            </Button>
            <Button to={appRoutes.verify} variant="primary" size="sm" className="whitespace-nowrap">
              <span>Enter Campus</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>

          {/* Mobile Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink-200/80 bg-surface/90 text-ink-900 transition-colors hover:border-lavender-300 hover:bg-lavender-50 md:hidden"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>
      </Container>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-b border-ink-200/70 bg-warm-white/95 backdrop-blur-xl md:hidden"
          >
            <Container className="py-5 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-lavender-200 bg-lavender-50 px-3.5 py-1.5 text-xs font-medium text-lavender-700">
                <GraduationCap className="h-3.5 w-3.5" />
                <span>
                  {campusConfig.collegeName} · @{campusConfig.emailDomain}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                {primaryNavItems.map((item) => {
                  const isHash = item.to.startsWith("/#");
                  return isHash ? (
                    <button
                      key={item.to}
                      type="button"
                      onClick={() => handleNavClick(item.to)}
                      className="w-full rounded-2xl px-4 py-2.5 text-left text-sm font-medium text-ink-800 transition-colors hover:bg-lavender-50 hover:text-lavender-700"
                    >
                      {item.label}
                    </button>
                  ) : (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="rounded-2xl px-4 py-2.5 text-sm font-medium text-ink-800 transition-colors hover:bg-lavender-50 hover:text-lavender-700"
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-ink-200/70">
                <Button to={appRoutes.discover} variant="secondary" className="w-full">
                  Discover
                </Button>
                <Button to={appRoutes.matches} variant="secondary" className="w-full">
                  Matches &amp; Chat
                </Button>
                <Button to={appRoutes.verify} variant="primary" className="w-full">
                  <span>Enter {campusConfig.shortName}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
