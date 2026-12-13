import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { campusConfig } from "../../config/campus";
import { appRoutes } from "../../config/navigation";
import { BrandMark } from "../ui/BrandMark";
import { Container } from "../ui/Container";

export function Footer() {
  return (
    <footer className="border-t border-ink-200/70 bg-warm-cream/65 py-12 sm:py-16">
      <Container>
        <div className="grid gap-10 md:grid-cols-12 md:items-start">
          <div className="md:col-span-5 space-y-4">
            <BrandMark size="sm" campusShortName={campusConfig.shortName} showTagline />
            <p className="max-w-sm text-sm leading-relaxed text-ink-500">
              {campusConfig.tagline} Chemistry first, photos only when the feeling is mutual.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-blush-200/80 bg-blush-50/90 px-3.5 py-1.5 text-xs font-medium text-ink-700">
              <Sparkles className="h-3.5 w-3.5 text-blush-500" />
              <span>
                Configured for <strong className="font-semibold">{campusConfig.collegeName}</strong>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">
                Experience
              </p>
              <ul className="space-y-2 text-sm text-ink-700">
                <li>
                  <a href="/#how-it-works" className="hover:text-lavender-700 transition-colors">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="/#campus-spots" className="hover:text-lavender-700 transition-colors">
                    Campus Spots
                  </a>
                </li>
                <li>
                  <a href="/#etiquette" className="hover:text-lavender-700 transition-colors">
                    Etiquette
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">
                Campus Portal
              </p>
              <ul className="space-y-2 text-sm text-ink-700">
                <li>
                  <Link to={appRoutes.verify} className="hover:text-lavender-700 transition-colors">
                    Campus Verification
                  </Link>
                </li>
                <li>
                  <Link to={appRoutes.discover} className="hover:text-lavender-700 transition-colors">
                    Blind Discovery
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3 col-span-2 sm:col-span-1">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">
                Edition Info
              </p>
              <p className="text-sm text-ink-700">{campusConfig.city}</p>
              <p className="text-xs text-ink-500">
                {campusConfig.currentTerm} · @{campusConfig.emailDomain}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-ink-200/70 pt-6 text-xs text-ink-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} dateNoLook · Single-Campus Prototype</p>
          <p>Frontend experience with configurable campus data · No backend connected</p>
        </div>
      </Container>
    </footer>
  );
}
