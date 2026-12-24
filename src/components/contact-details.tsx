import { Download, Mail } from "lucide-react";
import { CopyButton } from "@/components/ui/copy-button";
import { buttonClass } from "@/components/ui/button";
import { profile } from "@/content/profile";

export function ContactDetails() {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <a
          href={`mailto:${profile.email}`}
          className="text-xl heading break-all text-link md:text-3xl"
        >
          {profile.email}
        </a>
        <CopyButton text={profile.email} label="Copy email address" />
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={`mailto:${profile.email}`} className={buttonClass("primary")}>
          <Mail size={17} aria-hidden /> Write an email
        </a>
        <a href={profile.cvPath} download className={buttonClass("secondary")}>
          <Download size={17} aria-hidden /> Download CV
        </a>
        {profile.links.github ? (
          <a href={profile.links.github} className={buttonClass("secondary")}>
            GitHub
          </a>
        ) : null}
        {profile.links.linkedin ? (
          <a href={profile.links.linkedin} className={buttonClass("secondary")}>
            LinkedIn
          </a>
        ) : null}
      </div>
    </div>
  );
}
