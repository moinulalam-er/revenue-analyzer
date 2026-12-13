import Image from "next/image";
import Link from "next/link";

// ─────────────────────────────────────────────────────────────────────────────
// PROFILE — edit these values to update the About Me section. The photo lives
// at public/profile.jpg.
// ─────────────────────────────────────────────────────────────────────────────
const PROFILE = {
  name: "Moinul Alam",
  title: "VP Marketing",
  location: "Dhaka, Bangladesh",
  email: "moinul.alam@eaglerockai.com",
  bio: [
    "Welcome to my portfolio. This space showcases my professional background, projects, and the tools I use to turn data into decisions.",
    "Feel free to reach out — I am always happy to connect and collaborate on interesting problems.",
  ],
};

export default function AboutMe() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <header className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          About Me
        </h1>
        <p className="mt-2 text-slate-500">
          A professional profile and an interactive revenue analytics tool, all in one place.
        </p>
      </header>

      <div className="grid gap-8 md:grid-cols-[minmax(0,340px)_1fr] lg:gap-12">
        <Image
          src="/profile.jpg"
          alt={`Portrait of ${PROFILE.name}`}
          width={620}
          height={620}
          priority
          className="aspect-square w-full rounded-3xl object-cover ring-1 ring-slate-200"
        />

        <div className="flex flex-col justify-center gap-6">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              {PROFILE.name}
            </h2>
            <p className="mt-2 text-base font-medium text-blue-600">{PROFILE.title}</p>
          </div>

          <div className="space-y-3 text-lg leading-8 text-slate-600">
            {PROFILE.bio.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700">
              {PROFILE.location}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700">
              {PROFILE.email}
            </span>
          </div>

          <div className="mt-2">
            <Link
              href="/revenue"
              className="inline-flex items-center justify-center rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Explore the Revenue Analyzer
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}