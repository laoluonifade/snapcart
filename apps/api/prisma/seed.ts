import { PrismaClient, BrandStatus, Gender, Role, SizeCode } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const pass = await bcrypt.hash('Password123!', 10);

  const [admin, menswear, womenwear, street] = await Promise.all([
    prisma.user.upsert({
      where: { email: 'admin@readytowear.com' },
      update: {},
      create: {
        email: 'admin@readytowear.com',
        fullName: 'Platform Admin',
        passwordHash: pass,
        role: Role.PLATFORM_ADMIN,
      },
    }),
    prisma.brand.upsert({
      where: { slug: 'northline' },
      update: {},
      create: { name: 'Northline', slug: 'northline', status: BrandStatus.APPROVED },
    }),
    prisma.brand.upsert({
      where: { slug: 'atelier-luna' },
      update: {},
      create: { name: 'Atelier Luna', slug: 'atelier-luna', status: BrandStatus.APPROVED },
    }),
    prisma.brand.upsert({
      where: { slug: 'mono-block' },
      update: {},
      create: { name: 'Mono Block', slug: 'mono-block', status: BrandStatus.APPROVED },
    }),
  ]);

  await prisma.user.upsert({
    where: { email: 'brand@northline.com' },
    update: {},
    create: {
      email: 'brand@northline.com',
      fullName: 'Northline Owner',
      passwordHash: pass,
      role: Role.BRAND_ADMIN,
      brandId: menswear.id,
    },
  });

  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'hoodies' },
      update: {},
      create: { name: 'Hoodies', slug: 'hoodies' },
    }),
    prisma.category.upsert({
      where: { slug: 'dresses' },
      update: {},
      create: { name: 'Dresses', slug: 'dresses' },
    }),
    prisma.category.upsert({
      where: { slug: 'shirts' },
      update: {},
      create: { name: 'Shirts', slug: 'shirts' },
    }),
  ]);

  const hoodie = await prisma.product.create({
    data: {
      brandId: menswear.id,
      categoryId: categories[0].id,
      name: 'Oversized Night Hoodie',
      description: 'Heavyweight brushed fleece hoodie built for relaxed evening fits.',
      gender: Gender.UNISEX,
      price: 47000,
      discountPrice: 43000,
      fabric: 'Cotton Fleece',
      fitType: 'Oversized',
      tags: ['hoodie', 'oversized', 'night'],
      imageUrls: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab'],
      featured: true,
      popularity: 98,
    },
  });

  await prisma.productVariant.createMany({
    data: [
      { productId: hoodie.id, size: SizeCode.M, color: 'Black', sku: 'NORTH-HOOD-BLK-M', stock: 40 },
      { productId: hoodie.id, size: SizeCode.L, color: 'Black', sku: 'NORTH-HOOD-BLK-L', stock: 32 },
      { productId: hoodie.id, size: SizeCode.XL, color: 'Black', sku: 'NORTH-HOOD-BLK-XL', stock: 20 },
    ],
    skipDuplicates: true,
  });

  const dress = await prisma.product.create({
    data: {
      brandId: womenwear.id,
      categoryId: categories[1].id,
      name: 'Office Midi Dress',
      description: 'Structured midi dress designed for office-to-evening transitions.',
      gender: Gender.WOMEN,
      price: 52000,
      fabric: 'Cotton Blend',
      fitType: 'Regular',
      tags: ['dress', 'midi', 'office'],
      imageUrls: ['https://images.unsplash.com/photo-1515372039744-b8f02a3ae446'],
      featured: true,
      popularity: 85,
    },
  });

  await prisma.productVariant.createMany({
    data: [
      { productId: dress.id, size: SizeCode.S, color: 'Navy', sku: 'LUNA-MIDI-NAVY-S', stock: 20 },
      { productId: dress.id, size: SizeCode.M, color: 'Navy', sku: 'LUNA-MIDI-NAVY-M', stock: 25 },
      { productId: dress.id, size: SizeCode.L, color: 'Navy', sku: 'LUNA-MIDI-NAVY-L', stock: 18 },
    ],
    skipDuplicates: true,
  });

  const shirt = await prisma.product.create({
    data: {
      brandId: street.id,
      categoryId: categories[2].id,
      name: 'Layered Utility Shirt',
      description: 'Breathable utility shirt with contemporary cropped silhouette.',
      gender: Gender.UNISEX,
      price: 36500,
      fabric: 'Poplin',
      fitType: 'Boxy',
      tags: ['shirt', 'utility', 'street'],
      imageUrls: ['https://images.unsplash.com/photo-1516826957135-700dedea698c'],
      popularity: 76,
    },
  });

  await prisma.productVariant.createMany({
    data: [
      { productId: shirt.id, size: SizeCode.M, color: 'Cobalt', sku: 'MONO-UTIL-COB-M', stock: 50 },
      { productId: shirt.id, size: SizeCode.L, color: 'Cobalt', sku: 'MONO-UTIL-COB-L', stock: 45 },
    ],
    skipDuplicates: true,
  });

  console.log('Seed complete', { adminId: admin.id });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
