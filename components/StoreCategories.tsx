import Link from "next/link";
import {CategoryIcon} from "@/components/CategoryIcon";
import {categoryTone} from "@/lib/category-tone";
import {categoryHref} from "@/lib/taxonomy";

export function StoreCategories({
  categories,
  active,
  categoryHref: categoryHrefProp,
  allLabel = "All apps",
  ariaLabel = "Browse app categories",
}: {
  categories: readonly string[];
  active?: string;
  categoryHref?: (category: string) => string;
  allLabel?: string;
  ariaLabel?: string;
}) {
  if (!categories.length) return null;
  const href = categoryHrefProp ?? ((category: string) => category ? categoryHref(category) : "/apps");

  return <nav className="store-category-strip" aria-label={ariaLabel}>
    <Link href={href("")} className="store-category-chip" aria-current={active === "" ? "page" : undefined}>
      <CategoryIcon category={allLabel} /> {allLabel}
    </Link>
    {categories.map((category) => <Link
      key={category}
      href={href(category)}
      className="store-category-chip"
      data-tone={categoryTone(category)}
      aria-current={category === active ? "page" : undefined}
    >
      <CategoryIcon category={category} /> {category}
    </Link>)}
  </nav>;
}
