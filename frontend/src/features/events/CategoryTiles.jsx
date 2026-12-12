import { CATEGORIES } from "./categories";
import CategoryTile from "./CategoryTile";

/** Photo buttons that filter by category. Pressing the active one clears it. */
export default function CategoryTiles({ selected, onSelect }) {
  return (
    <div
      role="group"
      aria-label="Category"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
    >
      {CATEGORIES.map((category) => {
        const isActive = selected === category.value;

        return (
          <CategoryTile
            key={category.value}
            as="button"
            type="button"
            category={category}
            aria-pressed={isActive}
            onClick={() => onSelect(isActive ? "" : category.value)}
            className={`h-24 sm:h-28 ${isActive ? "ring-3 ring-sun" : ""}`}
          />
        );
      })}
    </div>
  );
}
