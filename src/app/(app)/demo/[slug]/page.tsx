import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { projects } from "@/content/projects";
import { LazyDemo } from "@/features/lazy-demo";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

interface DemoPageProps {
  params: Promise<{ slug: string }>;
}

async function findProject(params: DemoPageProps["params"]) {
  const { slug } = await params;
  const project = projects.find((candidate) => candidate.slug === slug);
  if (!project) notFound();
  return project;
}

export async function generateMetadata({
  params,
}: DemoPageProps): Promise<Metadata> {
  const { slug, title, summary } = await findProject(params);
  return {
    title: `${title}, demo`,
    description: summary,
    // The project page explains the demonstration, so search engines get that one.
    alternates: { canonical: `/projects/${slug}` },
  };
}

/** A demonstration on its own page, without the header and footer of the site. */
export default async function DemoPage({ params }: DemoPageProps) {
  const { slug, title } = await findProject(params);
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-bg">
        <div className="mx-auto flex h-14 max-w-[100rem] items-center gap-4 px-3 md:px-6">
          <Link
            href={`/projects/${slug}`}
            className="flex min-h-10 shrink-0 items-center gap-2 rounded-control px-2 text-sm text-ink-soft transition-colors hover:text-ink"
          >
            <ArrowLeft size={17} aria-hidden />
            <span className="max-sm:sr-only">About this project</span>
          </Link>
          <h1 className="min-w-0 truncate heading">{title}</h1>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main
        id="content"
        tabIndex={-1}
        className="mx-auto max-w-[100rem] px-3 py-3 outline-none md:px-6 md:py-6"
      >
        <h2 className="sr-only">Demonstration</h2>
        <LazyDemo slug={slug} />
      </main>
    </>
  );
}
