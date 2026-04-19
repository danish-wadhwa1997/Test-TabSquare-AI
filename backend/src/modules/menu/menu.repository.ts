import { prisma } from '../../db/client';
import type { Prisma } from '@prisma/client';

const menuItemInclude = {
  category: true,
  optionGroups: { include: { options: true } },
  tags: { include: { tag: true } },
} as const;

export const menuRepository = {
  async findCategoriesWithItems() {
    return prisma.menuCategory.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        items: {
          include: menuItemInclude,
        },
      },
    });
  },

  async findItemById(id: string) {
    return prisma.menuItem.findUnique({
      where: { id },
      include: menuItemInclude,
    });
  },

  async findManyByIds(ids: string[]) {
    if (ids.length === 0) return [];
    return prisma.menuItem.findMany({
      where: { id: { in: ids } },
      include: menuItemInclude,
    });
  },

  async findManyFiltered(args: {
    search?: string;
    categoryId?: string;
    minPrice?: number;
    maxPrice?: number;
    tagSlugs?: string[];
  }) {
    const where: Prisma.MenuItemWhereInput = { isAvailable: true };

    if (args.search?.trim()) {
      where.OR = [
        { name: { contains: args.search, mode: 'insensitive' } },
        { description: { contains: args.search, mode: 'insensitive' } },
      ];
    }
    if (args.categoryId) where.categoryId = args.categoryId;
    if (args.minPrice != null || args.maxPrice != null) {
      where.basePrice = {};
      if (args.minPrice != null) (where.basePrice as Record<string, number>).gte = args.minPrice;
      if (args.maxPrice != null) (where.basePrice as Record<string, number>).lte = args.maxPrice;
    }
    if (args.tagSlugs?.length) {
      where.tags = {
        some: { tag: { slug: { in: args.tagSlugs } } },
      };
    }

    return prisma.menuItem.findMany({
      where,
      include: menuItemInclude,
      orderBy: { name: 'asc' },
    });
  },
};
