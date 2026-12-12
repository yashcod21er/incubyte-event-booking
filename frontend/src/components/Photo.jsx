/** A decorative stock photo from `public/photos`, in two sizes. */
export default function Photo({ file, sizes, isPriority = false, className = "" }) {
  return (
    <img
      src={`/photos/${file}-640.webp`}
      srcSet={`/photos/${file}-640.webp 640w, /photos/${file}-1600.webp 1600w`}
      sizes={sizes}
      width="1600"
      height="1067"
      alt=""
      loading={isPriority ? "eager" : "lazy"}
      fetchPriority={isPriority ? "high" : "auto"}
      className={`object-cover ${className}`}
    />
  );
}
