import Photo from "../../components/Photo";

/** A photo with a category's name on it. Render it `as` a button or a link. */
export default function CategoryTile({ as: Component, category, className = "", ...props }) {
  return (
    <Component
      className={`group relative isolate block overflow-hidden rounded-2xl text-left ${className}`}
      {...props}
    >
      <Photo
        file={category.photo}
        sizes="(min-width: 64rem) 26rem, 50vw"
        className="absolute inset-0 -z-10 size-full transition-transform duration-500 group-hover:scale-105"
      />
      <span className="absolute inset-0 -z-10 bg-linear-to-t from-night/90 via-night/30 to-transparent" />
      <span className="absolute bottom-3 left-4 font-display text-2xl leading-none font-bold">
        {category.plural}
      </span>
    </Component>
  );
}
