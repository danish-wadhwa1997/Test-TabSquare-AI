import { menuRepository } from './menu.repository';
import type { MenuListQuery } from './menu.types';
import type { MenuItemDto, MenuCategoryDto, MenuItemOptionGroupDto, MenuItemOptionDto } from './menu.types';
import { Decimal } from '@prisma/client/runtime/library';

function decimalToNumber(d: Decimal | number): number {
  return typeof d === 'number' ? d : Number(d);
}

function mapOption(o: { id: string; name: string; priceDelta: Decimal; isDefault: boolean }): MenuItemOptionDto {
  return {
    id: o.id,
    name: o.name,
    priceDelta: decimalToNumber(o.priceDelta),
    isDefault: o.isDefault,
  };
}

function mapOptionGroup(g: {
  id: string;
  name: string;
  required: boolean;
  minSelect: number;
  maxSelect: number;
  options: Array<{ id: string; name: string; priceDelta: Decimal; isDefault: boolean }>;
}): MenuItemOptionGroupDto {
  return {
    id: g.id,
    name: g.name,
    required: g.required,
    minSelect: g.minSelect,
    maxSelect: g.maxSelect,
    options: g.options.map(mapOption),
  };
}

function mapItem(item: {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  basePrice: Decimal;
  prepTimeMinutes: number;
  isAvailable: boolean;
  optionGroups: Array<{
    id: string;
    name: string;
    required: boolean;
    minSelect: number;
    maxSelect: number;
    options: Array<{ id: string; name: string; priceDelta: Decimal; isDefault: boolean }>;
  }>;
  tags: Array<{ tag: { slug: string } }>;
}): MenuItemDto {
  return {
    id: item.id,
    categoryId: item.categoryId,
    name: item.name,
    description: item.description,
    imageUrl: item.imageUrl,
    basePrice: decimalToNumber(item.basePrice),
    prepTimeMinutes: item.prepTimeMinutes,
    isAvailable: item.isAvailable,
    tags: item.tags.map((t) => t.tag.slug),
    optionGroups: item.optionGroups.map(mapOptionGroup),
  };
}

type CategoryWithItems = Awaited<ReturnType<typeof menuRepository.findCategoriesWithItems>>[number];

export const menuService = {
  async getMenuByCategories(): Promise<MenuCategoryDto[]> {
    const categories = await menuRepository.findCategoriesWithItems();
    return categories.map((c: CategoryWithItems) => ({
      id: c.id,
      name: c.name,
      sortOrder: c.sortOrder,
      items: c.items.map((item) => mapItem(item as Parameters<typeof mapItem>[0])),
    }));
  },

  async getItemById(id: string): Promise<MenuItemDto | null> {
    const item = await menuRepository.findItemById(id);
    return item ? mapItem(item) : null;
  },

  async listFiltered(query: MenuListQuery): Promise<MenuItemDto[]> {
    const items = await menuRepository.findManyFiltered({
      search: query.search,
      categoryId: query.categoryId,
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      tagSlugs: query.tags,
    });
    return items.map((item) => mapItem(item as Parameters<typeof mapItem>[0]));
  },
};
