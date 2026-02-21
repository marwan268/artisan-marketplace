import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import mongoose, { Types } from "mongoose";

import { User } from "../models/user.model.ts";
import { Category } from "../models/category.model.ts";
import { Product } from "../models/product.model.ts";
import { Order, type OrderDocument } from "../models/order.model.ts";
import { Review } from "../models/review.model.ts";

dotenv.config({ path: ".env" });

const PASSWORD = "Password123!";
const HASH_ROUNDS = 12;

const categorySeeds = [
  {
    name: "Handcrafted Furniture",
    description: "Artisan-made tables, chairs, and storage pieces.",
  },
  {
    name: "Home Decor",
    description: "Decorative handmade objects for cozy interiors.",
  },
  {
    name: "Pottery & Ceramics",
    description: "Functional and decorative pottery crafted by hand.",
  },
  {
    name: "Textiles & Weaving",
    description: "Handwoven textiles, rugs, and cushions.",
  },
  {
    name: "Jewelry",
    description: "Handmade rings, necklaces, earrings, and bracelets.",
  },
  {
    name: "Leather Goods",
    description: "Hand-stitched bags, wallets, belts, and accessories.",
  },
  {
    name: "Wood Art",
    description: "Decor and gift pieces carved and assembled from wood.",
  },
  {
    name: "Metal Craft",
    description: "Forged and sculpted metal pieces and accessories.",
  },
  {
    name: "Lighting",
    description: "Handmade lighting fixtures and artisan lamps.",
  },
  {
    name: "Wall Art",
    description: "Canvas, framed, and mixed-media wall pieces.",
  },
];

const artisanSeeds = [
  {
    firstName: "Youssef",
    lastName: "Amrani",
    email: "artisan1@artisanma.com",
    bio: "Woodworker focused on clean, durable furniture inspired by traditional Moroccan forms.",
    specialty: "Handcrafted Furniture",
    location: "Marrakech, Morocco",
    locationCoordinates: { lat: 31.6295, lng: -7.9811 },
  },
  {
    firstName: "Khadija",
    lastName: "Bennani",
    email: "artisan2@artisanma.com",
    bio: "Ceramic artist producing small-batch tableware with hand-painted glazes.",
    specialty: "Pottery & Ceramics",
    location: "Fes, Morocco",
    locationCoordinates: { lat: 34.0181, lng: -5.0078 },
  },
  {
    firstName: "Hamza",
    lastName: "Tazi",
    email: "artisan3@artisanma.com",
    bio: "Metal craftsman creating decorative and functional pieces with modern finishes.",
    specialty: "Metal Craft",
    location: "Casablanca, Morocco",
    locationCoordinates: { lat: 33.5731, lng: -7.5898 },
  },
  {
    firstName: "Nora",
    lastName: "Idrissi",
    email: "artisan4@artisanma.com",
    bio: "Textile artisan weaving rugs and cushions using natural fibers and bold patterns.",
    specialty: "Textiles & Weaving",
    location: "Tangier, Morocco",
    locationCoordinates: { lat: 35.7595, lng: -5.834 },
  },
  {
    firstName: "Ilyas",
    lastName: "Cherkaoui",
    email: "artisan5@artisanma.com",
    bio: "Leather maker known for structured bags and everyday accessories.",
    specialty: "Leather Goods",
    location: "Rabat, Morocco",
    locationCoordinates: { lat: 34.0209, lng: -6.8416 },
  },
  {
    firstName: "Salma",
    lastName: "Mernissi",
    email: "artisan6@artisanma.com",
    bio: "Jewelry designer crafting lightweight statement pieces in mixed metals.",
    specialty: "Jewelry",
    location: "Agadir, Morocco",
    locationCoordinates: { lat: 30.4278, lng: -9.5981 },
  },
  {
    firstName: "Ayoub",
    lastName: "Bouzidi",
    email: "artisan7@artisanma.com",
    bio: "Lighting specialist building warm ambient fixtures for homes and studios.",
    specialty: "Lighting",
    location: "Meknes, Morocco",
    locationCoordinates: { lat: 33.8935, lng: -5.5473 },
  },
  {
    firstName: "Mariam",
    lastName: "Alaoui",
    email: "artisan8@artisanma.com",
    bio: "Home decor curator producing hand-finished accents and wall objects.",
    specialty: "Home Decor",
    location: "Essaouira, Morocco",
    locationCoordinates: { lat: 31.5085, lng: -9.7595 },
  },
  {
    firstName: "Rachid",
    lastName: "Karimi",
    email: "artisan9@artisanma.com",
    bio: "Wood artist creating sculptural wall pieces and custom decor sets.",
    specialty: "Wood Art",
    location: "Oujda, Morocco",
    locationCoordinates: { lat: 34.6814, lng: -1.9086 },
  },
  {
    firstName: "Imane",
    lastName: "Zahiri",
    email: "artisan10@artisanma.com",
    bio: "Mixed-media artist combining canvas textures with handmade framing.",
    specialty: "Wall Art",
    location: "Kenitra, Morocco",
    locationCoordinates: { lat: 34.261, lng: -6.5802 },
  },
];

const userSeeds = [
  { firstName: "Sara", lastName: "Haddad", email: "user1@artisanma.com" },
  { firstName: "Omar", lastName: "Naciri", email: "user2@artisanma.com" },
  { firstName: "Lina", lastName: "Fassi", email: "user3@artisanma.com" },
  { firstName: "Adil", lastName: "Rami", email: "user4@artisanma.com" },
];

const adminSeed = {
  firstName: "Super",
  lastName: "Admin",
  email: "admin@artisanma.com",
};

const productNameBank = [
  "Atlas",
  "Medina",
  "Sahara",
  "Kasbah",
  "Argan",
  "Mosaic",
  "Zellige",
  "Marrakech",
  "Andalus",
  "Nomad",
  "Riad",
  "Souk",
  "Amber",
  "Cedar",
  "Copper",
];

const shippingCities = ["Casablanca", "Rabat", "Marrakech", "Tangier", "Fes"];

const reviewComments = [
  "Excellent craftsmanship and premium finish. Highly recommended.",
  "Looks exactly like the photos and feels durable.",
  "Beautiful artisan work. Packaging and delivery were great.",
  "Very good quality for the price, would buy again.",
  "The details are impressive and the material feels solid.",
  "Great product with authentic handmade style.",
];

const slugify = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const makeAvatar = (seed: string) =>
  `https://i.pravatar.cc/300?u=${encodeURIComponent(seed)}`;

const makeProductImages = (keywords: string[], seedBase: string): string[] =>
  Array.from({ length: 5 }, (_, index) => {
    const topic = keywords.join("-").toLowerCase().replace(/\s+/g, "-");
    return `https://picsum.photos/seed/${encodeURIComponent(
      `${topic}-${seedBase}-${index + 1}`,
    )}/1200/1200`;
  });

const makeReviewImages = (seedBase: string, count: number): string[] =>
  Array.from(
    { length: count },
    (_, index) =>
      `https://picsum.photos/seed/${encodeURIComponent(
        `review-${seedBase}-${index + 1}`,
      )}/800/800`,
  );

const randomInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const randomPrice = (): number => randomInt(25, 350) * 1;

const buildProductDescription = (
  artisanName: string,
  categoryName: string,
  productIndex: number,
): string =>
  `${artisanName} handcrafted this ${categoryName.toLowerCase()} piece using traditional techniques. Edition ${
    productIndex + 1
  } with premium finishing for modern interiors.`;

const seed = async () => {
  const dbUri = process.env.DATABASE_LOCAL;
  if (!dbUri) {
    throw new Error("DATABASE_LOCAL is not set in backend/.env");
  }

  await mongoose.connect(dbUri);
  const shouldReset = !process.argv.includes("--no-reset");

  if (shouldReset) {
    await mongoose.connection.db?.dropDatabase();
    console.log("Database reset completed.");
  }

  const passwordHash = await bcrypt.hash(PASSWORD, HASH_ROUNDS);

  const createdAdmins = await User.create([
    {
      ...adminSeed,
      role: "admin",
      password: passwordHash,
      isVerified: true,
      profileImage: makeAvatar(adminSeed.email),
    },
  ]);
  const admin = createdAdmins[0]!;

  const artisans = await User.insertMany(
    artisanSeeds.map((artisan, index) => ({
      ...artisan,
      role: "artisan",
      password: passwordHash,
      isVerified: true,
      profileImage: makeAvatar(artisan.email),
      artisanVerificationStatus: "approved",
      artisanVerificationDocumentUrl: `https://res.cloudinary.com/demo/raw/upload/v1/artisan-verification-documents/seed-artisan-proof-${
        index + 1
      }.pdf`,
      artisanVerificationReviewedAt: new Date(),
    })),
  );

  const users = await User.insertMany(
    userSeeds.map((user) => ({
      ...user,
      role: "user",
      password: passwordHash,
      isVerified: true,
      profileImage: makeAvatar(user.email),
    })),
  );

  const categories = await Category.insertMany(
    categorySeeds.map((category) => ({
      ...category,
      slug: slugify(category.name),
      isActive: true,
    })),
  );

  const productsByArtisan = new Map<string, Types.ObjectId[]>();
  const productDocs: Array<{
    _id: Types.ObjectId;
    seller: Types.ObjectId;
    name: string;
    price: number;
    images: string[];
  }> = [];

  for (
    let artisanIndex = 0;
    artisanIndex < artisans.length;
    artisanIndex += 1
  ) {
    const artisan = artisans[artisanIndex]!;
    const artisanProductIds: Types.ObjectId[] = [];
    const artisanName = `${artisan.firstName} ${artisan.lastName}`;

    for (let productIndex = 0; productIndex < 10; productIndex += 1) {
      const primaryCategory =
        categories[(artisanIndex + productIndex) % categories.length]!;
      const secondaryCategory =
        categories[(artisanIndex + productIndex + 3) % categories.length]!;
      const categoryIds = [primaryCategory._id, secondaryCategory._id];
      if (productIndex % 3 === 0) {
        const thirdCategory =
          categories[(artisanIndex + productIndex + 6) % categories.length]!;
        categoryIds.push(thirdCategory._id);
      }
      const prefix =
        productNameBank[
          (artisanIndex + productIndex) % productNameBank.length
        ]!;
      const productName = `${prefix} ${primaryCategory.name.replace(/&/g, "").trim()} #${
        productIndex + 1
      }`;

      const product = await Product.create({
        name: productName,
        description: buildProductDescription(
          artisanName,
          primaryCategory.name,
          productIndex,
        ),
        price: randomPrice(),
        quantity: randomInt(5, 55),
        images: makeProductImages(
          [primaryCategory.name, "moroccan craft"],
          `${artisanIndex}-${productIndex}`,
        ),
        categories: categoryIds,
        seller: artisan._id,
        tags: [
          primaryCategory.slug,
          "handmade",
          "artisan",
          artisan.firstName.toLowerCase(),
        ],
        isActive: true,
      });

      artisanProductIds.push(product._id as Types.ObjectId);
      productDocs.push({
        _id: product._id as Types.ObjectId,
        seller: artisan._id as Types.ObjectId,
        name: product.name,
        price: product.price,
        images: product.images,
      });
    }

    productsByArtisan.set(String(artisan._id), artisanProductIds);
    await User.findByIdAndUpdate(artisan._id, { products: artisanProductIds });
  }

  const orders: OrderDocument[] = [];
  for (let i = 0; i < 4; i += 1) {
    const user = users[i]!;
    const artisan = artisans[i]!;
    const sellerProducts = productsByArtisan.get(String(artisan._id)) ?? [];

    const pickedProductIds = sellerProducts.slice(0, 2);
    const pickedProducts = pickedProductIds
      .map((id) =>
        productDocs.find((product) => String(product._id) === String(id)),
      )
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    const orderItems = pickedProducts.map((product) => ({
      product: product._id,
      quantity: randomInt(1, 2),
      price: product.price,
      name: product.name,
      image: product.images[0] ?? "https://placehold.co/600x600?text=Product",
    }));

    const itemsPrice = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const shippingPrice = 25;
    const taxPrice = Number((itemsPrice * 0.1).toFixed(2));
    const totalPrice = Number(
      (itemsPrice + shippingPrice + taxPrice).toFixed(2),
    );

    const order = await Order.create({
      user: user._id,
      seller: artisan._id,
      orderItems,
      shippingAddress: {
        firstName: user.firstName,
        lastName: user.lastName,
        address: `${100 + i * 5} Artisan Avenue`,
        city: shippingCities[i % shippingCities.length]!,
        postalCode: `20${randomInt(100, 999)}`,
        country: "Morocco",
        phone: `+2126000000${i + 1}`,
        email: user.email,
      },
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
      status: "delivered",
      isPaid: true,
      paidAt: new Date(),
      isDelivered: true,
      deliveredAt: new Date(),
      notes: "Seeded order for frontend testing.",
    });

    orders.push(order);
    await User.findByIdAndUpdate(user._id, {
      $addToSet: { orders: order._id },
    });
  }

  const createdReviews: Types.ObjectId[] = [];
  for (let i = 0; i < orders.length; i += 1) {
    const order = orders[i]!;
    const buyer = users[i]!;
    const secondReviewer = users[(i + 1) % users.length]!;

    for (const item of order.orderItems) {
      const productId = item.product as Types.ObjectId;

      const primaryReview = await Review.findOneAndUpdate(
        { product: productId, user: buyer._id },
        {
          product: productId,
          user: buyer._id,
          order: order._id,
          rating: randomInt(4, 5),
          comment: `Excellent quality and finishing. ${item.name} looks exactly as expected.`,
          isVerifiedPurchase: true,
          images: [],
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );

      if (primaryReview) {
        createdReviews.push(primaryReview._id as Types.ObjectId);
      }

      const secondaryReview = await Review.findOneAndUpdate(
        { product: productId, user: secondReviewer._id },
        {
          product: productId,
          user: secondReviewer._id,
          rating: randomInt(3, 5),
          comment: `Great artisan product. Design and materials are very good for this price.`,
          isVerifiedPurchase: false,
          images: [],
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );

      if (secondaryReview) {
        createdReviews.push(secondaryReview._id as Types.ObjectId);
      }
    }
  }

  // Add broader review coverage so product review pages look realistic
  for (let index = 0; index < productDocs.length; index += 1) {
    const product = productDocs[index]!;
    const reviewerA = users[index % users.length]!;
    const reviewerB = users[(index + 1) % users.length]!;
    const selectedReviewers = [reviewerA, reviewerB];

    for (
      let reviewerIndex = 0;
      reviewerIndex < selectedReviewers.length;
      reviewerIndex += 1
    ) {
      const reviewer = selectedReviewers[reviewerIndex]!;

      const existing = await Review.findOne({
        product: product._id,
        user: reviewer._id,
      }).select("_id");

      if (existing) {
        createdReviews.push(existing._id as Types.ObjectId);
        continue;
      }

      const seededReview = await Review.create({
        product: product._id,
        user: reviewer._id,
        rating: randomInt(3, 5),
        comment:
          reviewComments[(index + reviewerIndex) % reviewComments.length] ??
          "Great product.",
        isVerifiedPurchase: false,
        images:
          (index + reviewerIndex) % 3 === 0
            ? makeReviewImages(`${index}-${reviewerIndex}`, 2)
            : [],
      });

      createdReviews.push(seededReview._id as Types.ObjectId);
    }
  }

  const uniqueReviewIds = [
    ...new Set(createdReviews.map((id) => String(id))),
  ].map((id) => new Types.ObjectId(id));

  for (const user of users) {
    const userReviews = await Review.find({ user: user._id }).select("_id");
    await User.findByIdAndUpdate(user._id, {
      reviews: userReviews.map((review) => review._id),
    });
  }

  for (const product of productDocs) {
    const productReviews = await Review.find({ product: product._id }).select(
      "_id",
    );
    await Product.findByIdAndUpdate(product._id, {
      reviews: productReviews.map((review) => review._id),
    });
  }

  console.log("Seed completed successfully.");
  console.log(`Admin: ${admin.email} / ${PASSWORD}`);
  console.log(`Artisans created: ${artisans.length}`);
  console.log(`Users created: ${users.length}`);
  console.log(`Categories created: ${categories.length}`);
  console.log(`Products created: ${productDocs.length}`);
  console.log(`Orders created: ${orders.length}`);
  console.log(`Reviews created/updated: ${uniqueReviewIds.length}`);
};

seed()
  .then(async () => {
    await mongoose.connection.close();
    process.exit(0);
  })
  .catch(async (error: unknown) => {
    console.error("Seed failed:", error);
    await mongoose.connection.close();
    process.exit(1);
  });
