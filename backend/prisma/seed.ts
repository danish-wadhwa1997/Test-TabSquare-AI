import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@restaurant.local' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@restaurant.local',
      passwordHash: adminPassword,
      role: 'ADMIN',
    },
  });
  console.log('Admin user:', admin.email);

  const appetizers = await prisma.menuCategory.upsert({
    where: { id: 'cat-appetizers' },
    update: {},
    create: {
      id: 'cat-appetizers',
      name: 'Appetizers',
      sortOrder: 0,
    },
  });

  const mainCourse = await prisma.menuCategory.upsert({
    where: { id: 'cat-main' },
    update: {},
    create: {
      id: 'cat-main',
      name: 'Main Course',
      sortOrder: 1,
    },
  });

  const beverages = await prisma.menuCategory.upsert({
    where: { id: 'cat-beverages' },
    update: {},
    create: {
      id: 'cat-beverages',
      name: 'Beverages',
      sortOrder: 2,
    },
  });

  const tagVeg = await prisma.menuTag.upsert({
    where: { slug: 'vegetarian' },
    update: {},
    create: { name: 'Vegetarian', slug: 'vegetarian' },
  });
  const tagVegan = await prisma.menuTag.upsert({
    where: { slug: 'vegan' },
    update: {},
    create: { name: 'Vegan', slug: 'vegan' },
  });

  const soup = await prisma.menuItem.upsert({
    where: { id: 'item-soup' },
    update: {},
    create: {
      id: 'item-soup',
      categoryId: appetizers.id,
      name: 'Tomato Soup',
      description: 'Creamy tomato soup with basil',
      basePrice: 4.99,
      prepTimeMinutes: 10,
      isAvailable: true,
      stockQuantity: null,
    },
  });
  await prisma.menuItemTag.upsert({
    where: { menuItemId_tagId: { menuItemId: soup.id, tagId: tagVeg.id } },
    update: {},
    create: { menuItemId: soup.id, tagId: tagVeg.id },
  });

  const burger = await prisma.menuItem.upsert({
    where: { id: 'item-burger' },
    update: {},
    create: {
      id: 'item-burger',
      categoryId: mainCourse.id,
      name: 'Classic Burger',
      description: 'Beef patty with lettuce, tomato, onion',
      basePrice: 12.99,
      prepTimeMinutes: 15,
      isAvailable: true,
      stockQuantity: 50,
    },
  });
  const sizeGroup = await prisma.menuItemOptionGroup.upsert({
    where: { id: 'opt-size-burger' },
    update: {},
    create: {
      id: 'opt-size-burger',
      menuItemId: burger.id,
      name: 'Size',
      required: true,
      minSelect: 1,
      maxSelect: 1,
    },
  });
  await prisma.menuItemOption.upsert({
    where: { id: 'opt-reg' },
    update: {},
    create: { id: 'opt-reg', optionGroupId: sizeGroup.id, name: 'Regular', priceDelta: 0, isDefault: true },
  });
  await prisma.menuItemOption.upsert({
    where: { id: 'opt-large' },
    update: {},
    create: { id: 'opt-large', optionGroupId: sizeGroup.id, name: 'Large', priceDelta: 2, isDefault: false },
  });

  const cola = await prisma.menuItem.upsert({
    where: { id: 'item-cola' },
    update: {},
    create: {
      id: 'item-cola',
      categoryId: beverages.id,
      name: 'Cola',
      description: 'Chilled cola',
      basePrice: 2.49,
      prepTimeMinutes: 2,
      isAvailable: true,
      stockQuantity: null,
    },
  });
  await prisma.menuItemTag.upsert({
    where: { menuItemId_tagId: { menuItemId: cola.id, tagId: tagVegan.id } },
    update: {},
    create: { menuItemId: cola.id, tagId: tagVegan.id },
  });

  console.log('Seed completed.');
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
