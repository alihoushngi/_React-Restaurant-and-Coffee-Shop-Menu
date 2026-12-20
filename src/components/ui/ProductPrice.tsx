import type { Food } from "../../types/menu";
import { formatMenuPrice, formatPrice } from "../../lib/menu/utils";

interface ProductPriceProps {
  food: Food;
  appearance: "card" | "details";
}

const ProductPrice = ({ food, appearance }: ProductPriceProps) => {
  if (food.variants?.length) {
    return (
      <span className="grid w-full gap-1" data-product-price>
        {food.variants.map(({ key, label, description, price, enabled }) => (
          <span key={key} className="flex items-baseline gap-2 leading-6">
            <span className="min-w-0 text-xs font-medium text-zinc-600 [overflow-wrap:anywhere]">
              {label}{description && ` (${description})`}
              {!enabled && " (ناموجود)"}
            </span>
            <span className="whitespace-nowrap text-sm font-bold text-[#151515]">
              {formatMenuPrice(price)}
            </span>
          </span>
        ))}
      </span>
    );
  }
  const price =
    typeof food.price === "number" && Number.isFinite(food.price)
      ? food.price
      : null;
  const sizeClass =
    appearance === "details" ? "text-base leading-6" : "text-base leading-6";

  if (price === null) {
    return (
      <span
        className={`whitespace-nowrap font-bold text-[#151515] ${sizeClass}`}
        data-product-price
      >
        قیمت نامشخص
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-baseline whitespace-nowrap font-bold text-[#151515] ${sizeClass}`}
      data-product-price
    >
      {formatPrice(price)}
      <small className="mr-1 text-xs font-normal">تومان</small>
    </span>
  );
};

export default ProductPrice;
