import Link from "next/link";
import { profile } from "@/content/profile";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-raised">
      <div className="page-width grid gap-10 py-14 md:grid-cols-[1.2fr_1fr_1fr]">
        <div className="max-w-sm">
          <p className="text-lg heading">{profile.name}</p>
          <p className="mt-2 text-ink-soft">{profile.statement}</p>
        </div>
        <nav aria-label="Site">
          <h2 className="heading">Site</h2>
          <ul className="mt-3 grid gap-2 text-[0.9375rem] text-ink-soft">
            <li>
              <Link href="/projects" className="hover:text-ink">
                All projects and demos
              </Link>
            </li>
            <li>
              <Link href="/#experience" className="hover:text-ink">
                Experience
              </Link>
            </li>
            <li>
              <Link href="/#about" className="hover:text-ink">
                About
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Contact and links">
          <h2 className="heading">Contact</h2>
          <ul className="mt-3 grid gap-2 text-[0.9375rem] text-ink-soft">
            <li>
              <a href={`mailto:${profile.email}`} className="hover:text-ink">
                {profile.email}
              </a>
            </li>
            {profile.links.github ? (
              <li>
                <a href={profile.links.github} className="hover:text-ink">
                  GitHub
                </a>
              </li>
            ) : null}
            {profile.links.linkedin ? (
              <li>
                <a href={profile.links.linkedin} className="hover:text-ink">
                  LinkedIn
                </a>
              </li>
            ) : null}
            <li>
              <a href={profile.cvPath} download className="hover:text-ink">
                Download CV
              </a>
            </li>
          </ul>
        </nav>
        <p className="text-sm text-ink-soft md:col-span-3">
          Every demonstration on this site runs in your browser on fictional
          data. Nothing you type into them is stored or sent.
        </p>
      </div>
    </footer>
  );
}
