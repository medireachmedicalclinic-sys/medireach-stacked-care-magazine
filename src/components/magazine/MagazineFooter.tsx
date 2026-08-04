import { Link } from "@tanstack/react-router";
import { edition } from "@/content/august-2026";

export function MagazineFooter() {
  return (
    <footer className="mt-24 border-t border-rule bg-paper-deep">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="kicker">{edition.publisher}</p>
            <p className="display mt-2 text-3xl">Stacked Care</p>
            <p className="mt-3 max-w-sm text-sm text-muted-foreground">
              {edition.tagline}. A MediReach Digital Health Labs initiative connecting digital
              intelligence, medical technology and innovation for better healthcare across Africa.
            </p>
          </div>

          <nav aria-label="Edition sections">
            <p className="kicker">This edition</p>
            <ul className="mt-3 space-y-2 text-sm">
              {edition.articles.slice(0, 7).map((a) => (
                <li key={a.slug}>
                  <Link
                    to="/stacked-care/$slug"
                    params={{ slug: a.slug }}
                    className="text-muted-foreground transition-colors hover:text-primary-deep"
                  >
                    {a.section}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="kicker">Contact</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>medireachmedicalclinic@gmail.com</li>
              <li>Phone / WhatsApp: 0702294517</li>
              <li>www.medireachdigitalhealth.co.ke</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-t border-border pt-6 font-mono text-[0.6875rem] tracking-widest text-muted-foreground uppercase">
          <span className="min-w-0 truncate">© 2026 MediReach Digital Health</span>
          <span className="shrink-0">{edition.issue}</span>
        </div>
      </div>
    </footer>
  );
}
