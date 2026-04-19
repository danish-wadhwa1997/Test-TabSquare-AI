export interface MenuItemOptionDto {
  id: string;
  name: string;
  priceDelta: number;
  isDefault: boolean;
}

export interface MenuItemOptionGroupDto {
  id: string;
  name: string;
  required: boolean;
  minSelect: number;
  maxSelect: number;
  options: MenuItemOptionDto[];
}

export interface MenuItemDto {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  basePrice: number;
  prepTimeMinutes: number;
  isAvailable: boolean;
  tags: string[];
  optionGroups: MenuItemOptionGroupDto[];
}

export interface MenuCategoryDto {
  id: string;
  name: string;
  sortOrder: number;
  items: MenuItemDto[];
}

export interface MenuListQuery {
  search?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  tags?: string[];
}
