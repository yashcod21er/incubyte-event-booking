import { getCategory } from "./categories";

export default function CategoryLabel({ category }) {
  const { label, textClass } = getCategory(category);
  return <span className={`font-semibold ${textClass}`}>{label}</span>;
}
