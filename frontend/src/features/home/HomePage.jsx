import { Link } from "react-router";
import Button from "../../components/Button";
import Photo from "../../components/Photo";
import { CATEGORIES } from "../events/categories";
import CategoryTile from "../events/CategoryTile";

/**
 * The public front page. The API lists events only for logged-in users, so
 * each category link passes through the login page and then opens its events.
 */
export default function HomePage() {
  return (
    <>
      <title>Box Office</title>
      <section className="relative isolate overflow-hidden">
        <Photo file="concert-lasers" sizes="100vw" isPriority className="absolute inset-0 -z-10 size-full" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/40 to-night/10" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-night/80 to-transparent to-80%" />
        <div className="page-width flex min-h-[32rem] flex-col justify-end pt-24 pb-16 sm:min-h-[38rem]">
          <h1 className="max-w-4xl text-6xl leading-[0.9] font-extrabold sm:text-8xl">
            Find something worth going out for.
          </h1>
          <p className="mt-5 max-w-xl text-lg">
            Log in to see upcoming events, check the seats left and book your tickets.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button as={Link} to="/login" className="px-7 text-lg">
              Log in
            </Button>
            <Button as={Link} to="/register" variant="secondary" className="px-7 text-lg">
              Create an account
            </Button>
          </div>
        </div>
      </section>
      <section className="page-width mt-10">
        <h2 className="mb-6 text-5xl leading-none">Browse by category</h2>
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {CATEGORIES.map((category) => (
            <li key={category.value}>
              <CategoryTile
                as={Link}
                to={`/events?category=${category.value}`}
                category={category}
                className="h-36 sm:h-60"
              />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
