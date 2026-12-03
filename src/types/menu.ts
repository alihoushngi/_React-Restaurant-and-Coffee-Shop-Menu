export type CategoryDisplayType =
  | "LargeImage"
  | "SmallImageLeft"
  | "NoImage"
  | "FirstItemImage";

export interface MenuCategory {
  Id: number;

  Title: string;

  Rank: number;

  ParentId: number | null;

  OtherParentId: number | null;

  BeforeLunchRank: number;

  Delivery: boolean;

  HasChild: boolean;

  ImageUrl: string;

  DisplayType?: CategoryDisplayType | string | null;
  SuggestDrink?: boolean | null;
}

export interface MenuItem {
  Id: number;

  Title: string;

  Summary: string | null;

  Rank: number;

  CategoryId: number;

  CategoryParentId: number | null;

  Price: number | null;

  SmallPrice: number | null;

  IsHide?: boolean | null;
  Variants?: {
    Id: number;
    Title: string;
    Price: number;
    Enable?: boolean | null;
    IsHide?: boolean | null;
  }[] | null;

  Enable: boolean;

  HasPic: boolean;

  Delivery: boolean;

  JustTestTime: boolean;

  HideForMidweekBreakfast: boolean;

  ImageUrl: string;

  IsNew?: boolean;

  IsForTwo?: boolean | null;

  IsDietary?: boolean | null;

  IsVegetarian?: boolean | null;

  IsPopular?: boolean | null;

  IsRecommendedDrink?: boolean | null;

  ShowInSearch?: boolean | null;
}

export type MenuMode = "delivery" | "dineIn";

export interface MenuTreeNode {
  category: MenuCategory;

  categorySearchText: string;

  foods: Food[];

  subcategories: MenuTreeNode[];
}

export type MenuAvailability =
  | {
      type: "always";
    }
  | {
      type: "hours";
      availableFrom: string;
      availableTo: string;
    };

export interface Food {
  id: string | number;

  sourceItemId?: number;

  orderKey: string;

  menuMode: MenuMode;

  categoryId: string | number;

  categoryTitle: string;

  name: string;

  image: string;

  hasRealImage: boolean;

  hideImage?: boolean;

  shortDescription: string;

  price: number | null;

  enabled: boolean;

  isForTwo?: boolean;

  isDietary?: boolean;

  isVegetarian?: boolean;

  isPopular?: boolean;

  isRecommendedDrink?: boolean;

  showInSearch?: boolean;

  favoriteEnabled?: boolean;

  availability?: MenuAvailability;

  rank?: number;

  summary?: string | null;

  searchText: string;

  variants?: FoodVariant[];

  variant?: FoodVariantMeta;

  variantPresentation?: FoodVariantPresentation;
}

export type DietaryFilter = "all" | "vegetarian" | "dietary";

export type FoodImageLayout = "large" | "small-left" | "none";

export interface FoodVariantPresentation {
  style: "paired";

  actionLabel: string;

  sheetTitle: string;

  sheetSubtitle: string;

  optionLabel: string;
}

export interface FoodVariantMeta {
  key: string;

  label: string;

  description: string;

  categoryId: number;
}

export interface FoodVariant extends FoodVariantMeta {
  itemId: number;

  title: string;

  orderKey: string;

  price: number | null;

  enabled: boolean;

  image: string;

  hasRealImage: boolean;

  shortDescription: string;

  summary?: string | null;

  rank?: number;

  searchText: string;

  isForTwo?: boolean;

  isDietary?: boolean;

  isVegetarian?: boolean;

  isPopular?: boolean;

  isRecommendedDrink?: boolean;

  showInSearch?: boolean;
}

export interface FavoriteEntry {
  foodId: string;

  orderKey?: string;

  menuMode?: MenuMode;

  quantity: number;

  addedAt: string;
}

export interface OrderSelection {
  foodId: string;

  orderKey: string;

  menuMode: MenuMode;
}

export interface OrderSelectionQuantity extends OrderSelection {
  quantity: number;
}

export interface FoodVariantQuantity {
  variant: FoodVariant;
  quantity: number;
}
