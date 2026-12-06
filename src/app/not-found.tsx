import { ButtonLink } from "@/components/ui/button-link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 px-6">
      <p className="text-sm font-semibold text-muted">404</p>
      <h1 className="font-display text-3xl font-extrabold">This page doesn&apos;t exist yet.</h1>
      <p className="text-muted">It may still be in progress, or the link is wrong.</p>
      <ButtonLink href="/" className="self-start">
        Back to home
      </ButtonLink>
    </main>
  );
}
