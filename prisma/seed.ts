import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@paila.com.np").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "AdminPassword123!";
  const adminHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: "Paila Admin", role: "ADMIN" },
    create: {
      email: adminEmail,
      name: "Paila Admin",
      passwordHash: adminHash,
      role: "ADMIN",
    },
  });

  const customerHash = await bcrypt.hash("Customer123!", 10);
  const demoCustomer = await prisma.user.upsert({
    where: { email: "aarav@example.com" },
    update: {},
    create: {
      email: "aarav@example.com",
      name: "Aarav Shrestha",
      passwordHash: customerHash,
      role: "CUSTOMER",
    },
  });

  const categoriesData = [
    {
      name: "Carry",
      slug: "carry",
      description: "Weather-ready waxed canvas packs and everyday essentials.",
    },
    {
      name: "Coffee & Brew",
      slug: "coffee-brew",
      description: "Single-origin Ilam harvests and precision pour-over tools.",
    },
    {
      name: "Homeware",
      slug: "homeware",
      description: "Handmade stoneware, lokta lighting, and quiet objects for the home.",
    },
    {
      name: "Textiles",
      slug: "textiles",
      description: "Small-batch cashmere and natural-fibre weaves from the Kathmandu Valley.",
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description },
      create: cat,
    });
    categories[cat.slug] = saved.id;
  }

  const productsData = [
    {
      name: "Rara Waxed Canvas Daypack",
      slug: "rara-waxed-canvas-daypack",
      sku: "PL-CRY-001",
      description:
        "Built for monsoon commutes and weekend trailheads alike. Cut from 14 oz weather-resistant waxed cotton canvas in muted olive-slate with vegetable-tanned leather pulls, a suspended 15-inch laptop sleeve, and quiet brass hardware.",
      details: JSON.stringify([
        "18L capacity, fits up to 15-inch laptop",
        "14 oz dry-waxed cotton canvas outer",
        "YKK antique brass zippers with leather pulls",
        "Two deep exterior bottle pockets",
        "Hand-finished in Lalitpur workshop",
      ]),
      price: 6450,
      compareAtPrice: 7200,
      stock: 14,
      imageUrl: "/images/product-backpack.jpg",
      isFeatured: true,
      categoryId: categories["carry"],
    },
    {
      name: "Koshi Gooseneck Kettle",
      slug: "koshi-gooseneck-kettle",
      sku: "PL-CBW-002",
      description:
        "Balanced for slow, steady pours. Precision-tapered matte black stainless steel spout pairs with a hand-turned oiled walnut handle and lid knob so bloom and extraction feel effortless every morning.",
      details: JSON.stringify([
        "900 ml brewing capacity",
        "304 food-grade matte stainless steel body",
        "Counterbalanced American walnut handle",
        "Induction, gas, and electric stovetop compatible",
        "Integrated steam-vented snug lid",
      ]),
      price: 4800,
      compareAtPrice: null,
      stock: 9,
      imageUrl: "/images/product-kettle.jpg",
      isFeatured: true,
      categoryId: categories["coffee-brew"],
    },
    {
      name: "Lokta Paper Desk Lamp",
      slug: "lokta-paper-desk-lamp",
      sku: "PL-HMW-003",
      description:
        "A soft architectural glow crafted from sustainably harvested Nepali lokta bark paper. Resting on a solid turned walnut cylinder and brushed brass stem, it diffuses warm evening light across bedside tables and studios.",
      details: JSON.stringify([
        "Hand-pressed natural lokta paper cylinder shade",
        "Solid turned walnut base with felt pad",
        "Satin brushed brass stem",
        "Warm 2700K LED E27 bulb included",
        "1.8 m braided linen cord with inline switch",
      ]),
      price: 5400,
      compareAtPrice: 5900,
      stock: 6,
      imageUrl: "/images/product-lamp.jpg",
      isFeatured: true,
      categoryId: categories["homeware"],
    },
    {
      name: "Bhaktapur Stoneware Mugs",
      slug: "bhaktapur-stoneware-mugs",
      sku: "PL-HMW-004",
      description:
        "Wheel-thrown in small kiln batches in Bhaktapur. Each set of two mugs pairs an unglazed raw terracotta foot with a lightly speckled warm ivory satin glaze that keeps pour-over coffee warm longer.",
      details: JSON.stringify([
        "Set of 2 wheel-thrown ceramic mugs",
        "280 ml capacity each",
        "Food-safe matte speckled ivory glaze",
        "Raw stoneware base with subtle kiln variation",
        "Dishwasher safe; hand wash recommended",
      ]),
      price: 2200,
      compareAtPrice: null,
      stock: 22,
      imageUrl: "/images/product-mug.jpg",
      isFeatured: true,
      categoryId: categories["homeware"],
    },
    {
      name: "Ilam Single-Origin Arabica",
      slug: "ilam-single-origin-arabica",
      sku: "PL-CBW-005",
      description:
        "High-altitude washed Arabica grown at 1,550 m on small family terraces in Ilam. Medium-light roasted in Kathmandu for clean floral aroma, milk chocolate sweetness, and crisp Himalayan citrus finish.",
      details: JSON.stringify([
        "250 g whole bean (valve-sealed matte pouch)",
        "Elevation: 1,450–1,650 m, Eastern Nepal",
        "Tasting notes: Bergamot, toasted almond, panela",
        "Washed process, sun-dried on raised beds",
        "Roasted weekly in small 10 kg batches",
      ]),
      price: 950,
      compareAtPrice: null,
      stock: 38,
      imageUrl: "/images/product-coffee.jpg",
      isFeatured: false,
      categoryId: categories["coffee-brew"],
    },
    {
      name: "Mustang Oatmeal Cashmere Shawl",
      slug: "mustang-oatmeal-cashmere-shawl",
      sku: "PL-TXT-006",
      description:
        "Handwoven on traditional wooden looms from undyed Himalayan cashmere yarn. Featherlight yet deeply insulating, finished with hand-twisted fringe in a timeless natural oatmeal weave.",
      details: JSON.stringify([
        "100% ethically sourced Nepali cashmere",
        "Generous 200 × 70 cm wrap dimensions",
        "Undyed natural oatmeal herringbone weave",
        "Hand-twisted fine end fringe",
        "Includes breathable cotton storage pouch",
      ]),
      price: 8900,
      compareAtPrice: 9800,
      stock: 4,
      imageUrl: "/images/product-pashmina.jpg",
      isFeatured: true,
      categoryId: categories["textiles"],
    },
  ];

  const savedProducts: Record<string, { id: string; name: string; price: number; imageUrl: string }> = {};
  for (const prod of productsData) {
    const saved = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        name: prod.name,
        sku: prod.sku,
        description: prod.description,
        details: prod.details,
        price: prod.price,
        compareAtPrice: prod.compareAtPrice,
        imageUrl: prod.imageUrl,
        isFeatured: prod.isFeatured,
        categoryId: prod.categoryId,
      },
      create: prod,
    });
    savedProducts[prod.slug] = saved;
  }

  // Seed sample historical orders so the Admin dashboard has realistic data out of the box
  const existingOrder1 = await prisma.order.findUnique({
    where: { orderNumber: "PL-2026-1001" },
  });

  if (!existingOrder1) {
    const backpack = savedProducts["rara-waxed-canvas-daypack"];
    const coffee = savedProducts["ilam-single-origin-arabica"];
    const subtotal1 = backpack.price + coffee.price * 2;
    const delivery1 = 150;
    const order1 = await prisma.order.create({
      data: {
        orderNumber: "PL-2026-1001",
        userId: demoCustomer.id,
        customerName: "Aarav Shrestha",
        customerEmail: "aarav@example.com",
        customerPhone: "9841234567",
        shippingAddress: "Jhamsikhel Road, Ward 3",
        shippingCity: "Lalitpur",
        notes: "Call 15 minutes before delivery.",
        subtotal: subtotal1,
        deliveryCharge: delivery1,
        taxAmount: 0,
        totalAmount: subtotal1 + delivery1,
        status: "DELIVERED",
        paymentMethod: "ESEWA",
        paymentStatus: "COMPLETE",
        items: {
          create: [
            {
              productId: backpack.id,
              productName: backpack.name,
              productImage: backpack.imageUrl,
              unitPrice: backpack.price,
              quantity: 1,
              lineTotal: backpack.price,
            },
            {
              productId: coffee.id,
              productName: coffee.name,
              productImage: coffee.imageUrl,
              unitPrice: coffee.price,
              quantity: 2,
              lineTotal: coffee.price * 2,
            },
          ],
        },
      },
    });

    await prisma.payment.create({
      data: {
        orderId: order1.id,
        gateway: "ESEWA",
        transactionUuid: "SEED-TXN-2026-1001",
        productCode: "EPAYTEST",
        refId: "0008XYZ",
        amount: subtotal1 + delivery1,
        status: "COMPLETE",
        signatureValid: true,
        rawPayload: JSON.stringify({
          status: "COMPLETE",
          transaction_code: "0008XYZ",
          transaction_uuid: "SEED-TXN-2026-1001",
          total_amount: String(subtotal1 + delivery1),
          product_code: "EPAYTEST",
          seeded: true,
        }),
        verifiedAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
      },
    });
  }

  const existingOrder2 = await prisma.order.findUnique({
    where: { orderNumber: "PL-2026-1002" },
  });

  if (!existingOrder2) {
    const kettle = savedProducts["koshi-gooseneck-kettle"];
    const mugs = savedProducts["bhaktapur-stoneware-mugs"];
    const subtotal2 = kettle.price + mugs.price;
    const delivery2 = 150;
    const order2 = await prisma.order.create({
      data: {
        orderNumber: "PL-2026-1002",
        customerName: "Sita Gurung",
        customerEmail: "sita.gurung@example.com",
        customerPhone: "9851098765",
        shippingAddress: "Lakeside Street 6, Baidam",
        shippingCity: "Pokhara",
        subtotal: subtotal2,
        deliveryCharge: delivery2,
        taxAmount: 0,
        totalAmount: subtotal2 + delivery2,
        status: "PROCESSING",
        paymentMethod: "ESEWA",
        paymentStatus: "COMPLETE",
        items: {
          create: [
            {
              productId: kettle.id,
              productName: kettle.name,
              productImage: kettle.imageUrl,
              unitPrice: kettle.price,
              quantity: 1,
              lineTotal: kettle.price,
            },
            {
              productId: mugs.id,
              productName: mugs.name,
              productImage: mugs.imageUrl,
              unitPrice: mugs.price,
              quantity: 1,
              lineTotal: mugs.price,
            },
          ],
        },
      },
    });

    await prisma.payment.create({
      data: {
        orderId: order2.id,
        gateway: "ESEWA",
        transactionUuid: "SEED-TXN-2026-1002",
        productCode: "EPAYTEST",
        refId: "0009ABC",
        amount: subtotal2 + delivery2,
        status: "COMPLETE",
        signatureValid: true,
        rawPayload: JSON.stringify({
          status: "COMPLETE",
          transaction_code: "0009ABC",
          transaction_uuid: "SEED-TXN-2026-1002",
          total_amount: String(subtotal2 + delivery2),
          product_code: "EPAYTEST",
          seeded: true,
        }),
        verifiedAt: new Date(Date.now() - 1000 * 60 * 60 * 12),
      },
    });
  }

  console.log("Seed complete.");
  console.log("Admin login:", adminEmail);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
