import { Link } from "react-router";
import Button from "../components/Button";
import Photo from "../components/Photo";

export default function NotFoundPage() {
  return (
    <main className="relative isolate grid min-h-dvh content-end p-5 pb-16 sm:p-12 sm:pb-20">
      <title>Page not found | Box Office</title>
      <Photo file="theatre-curtain" sizes="100vw" isPriority className="absolute inset-0 -z-10 size-full" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/60 to-transparent" />
      <h1 className="text-7xl leading-none font-extrabold sm:text-9xl">Page not found</h1>
      <p className="mt-4 mb-8 text-lg">The address may be mistyped, or the page may have moved.</p>
      <div>
        <Button as={Link} to="/">
          Go to the home page
        </Button>
      </div>
    </main>
  );
}
