import type { Request, Response } from "express";
import mongoose from "mongoose";
import { Category } from "../models/category.model.ts";
import { User } from "../models/user.model.ts";

import { Product } from "../models/product.model.ts";
import type {
  CreateProductInput,
  UpdateProductInput,
} from "../schemas/product.schema.ts";
import type { QueryParams } from "../models/product.types.ts";
import imageUploadService from "../services/imageUpload.service.ts";

interface AuthRequest extends Request {
  user?: {
    _id: string;
    role?: string;
  };
  files?:
    | Express.Multer.File[]
    | { [fieldname: string]: Express.Multer.File[] };
}

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

type SearchSuggestionsQuery = {
  q?: string;
  type?: "products" | "artisans" | "all";
  limit?: string;
};

export const getProductSearchSuggestions = async (
  req: Request<{}, {}, {}, SearchSuggestionsQuery>,
  res: Response,
) => {
  try {
    const rawQuery = (req.query.q ?? "").trim();
    const query = rawQuery.slice(0, 80);
    const type = req.query.type ?? "all";
    const parsedLimit = Number(req.query.limit ?? 6);
    const limit = Number.isFinite(parsedLimit)
      ? Math.min(15, Math.max(3, parsedLimit))
      : 6;

    if (!query || query.length < 2) {
      return res.status(200).json({
        status: "success",
        data: {
          query,
          products: [],
          artisans: [],
        },
      });
    }

    const safeRegex = new RegExp(escapeRegex(query), "i");
    const includeProducts = type === "all" || type === "products";
    const includeArtisans = type === "all" || type === "artisans";

    let products: any[] = [];
    if (includeProducts) {
      const matchedProducts = await Product.find({
        isActive: true,
        $or: [
          { name: safeRegex },
          { description: safeRegex },
          { tags: safeRegex },
        ],
      })
        .select("_id name images price ratingsAverage ratingsQuantity seller")
        .sort("-createdAt")
        .limit(limit)
        .populate({ path: "seller", select: "firstName lastName profileImage" })
        .lean();

      products = matchedProducts.map((product) => ({
        id: String(product._id),
        name: product.name,
        image: Array.isArray(product.images) ? product.images[0] : undefined,
        price: product.price,
        ratingsAverage: product.ratingsAverage ?? 0,
        ratingsQuantity: product.ratingsQuantity ?? 0,
        seller: product.seller
          ? {
              id: String((product.seller as any)._id),
              firstName: (product.seller as any).firstName,
              lastName: (product.seller as any).lastName,
              profileImage: (product.seller as any).profileImage,
            }
          : null,
      }));
    }

    let artisans: any[] = [];
    if (includeArtisans) {
      const matchedArtisans = await User.find({
        role: "artisan",
        $or: [
          { firstName: safeRegex },
          { lastName: safeRegex },
          { email: safeRegex },
          { specialty: safeRegex },
          { location: safeRegex },
          {
            $expr: {
              $regexMatch: {
                input: { $concat: ["$firstName", " ", "$lastName"] },
                regex: escapeRegex(query),
                options: "i",
              },
            },
          },
        ],
      })
        .select("_id firstName lastName email profileImage specialty location")
        .sort("-createdAt")
        .limit(limit)
        .lean();

      const artisanIds = matchedArtisans.map((artisan) => artisan._id);
      const productCounts = await Product.aggregate([
        {
          $match: {
            isActive: true,
            seller: { $in: artisanIds },
          },
        },
        {
          $group: {
            _id: "$seller",
            count: { $sum: 1 },
          },
        },
      ]);

      const productCountByArtisanId = new Map(
        productCounts.map((item) => [String(item._id), Number(item.count) || 0]),
      );

      artisans = matchedArtisans.map((artisan) => ({
        id: String(artisan._id),
        firstName: artisan.firstName,
        lastName: artisan.lastName,
        email: artisan.email,
        profileImage: artisan.profileImage,
        specialty: artisan.specialty,
        location: artisan.location,
        productCount: productCountByArtisanId.get(String(artisan._id)) ?? 0,
      }));
    }

    return res.status(200).json({
      status: "success",
      data: {
        query,
        products,
        artisans,
      },
    });
  } catch (error) {
    console.error("Get search suggestions error:", error);
    return res.status(500).json({
      status: "error",
      message: "Failed to fetch search suggestions",
    });
  }
};

// Create product
export const createProduct = async (
  req: Request<{}, {}, CreateProductInput>,
  res: Response,
) => {
  try {
    // Get seller from authenticated user
    const sellerId = (req as any).user?._id;

    if (!sellerId) {
      return res.status(401).json({
        status: "failed",
        message: "Authentication required",
      });
    }

    // Handle uploaded files
    let imageUrls: string[] = [];
    const files = req.files as Express.Multer.File[] | undefined;

    if (files && files.length > 0) {
      const uploadedImages = await imageUploadService.uploadImages(files);
      imageUrls = uploadedImages.map((img) => img.url);
      console.log("Uploaded image URLs:", imageUrls);
    }

    if (imageUrls.length === 0) {
      return res.status(400).json({
        status: "failed",
        message: "At least one product image is required",
      });
    }

    // Categories are already transformed by zod
    const categories = req.body.categories; // This is already an array from zod transform
    console.log("Categories from zod:", categories);

    // Check if categories exist
    const categoriesExist = await Category.find({
      _id: { $in: categories },
    });

    if (categoriesExist.length !== categories.length) {
      return res.status(400).json({
        status: "failed",
        message: "One or more categories not found",
      });
    }

    // Tags are already transformed by zod
    const tags = req.body.tags; // This is already an array from zod transform
    console.log("Tags from zod:", tags);

    // Dimensions are already parsed by zod
    const dimensions = req.body.dimensions;
    console.log("Dimensions from zod:", dimensions);

    // Prepare product data with proper typing
    const productData: any = {
      name: req.body.name,
      description: req.body.description,
      price: req.body.price, // Already a number from zod transform
      quantity: req.body.quantity, // Already a number from zod transform
      images: imageUrls,
      categories: categories, // Already an array
      seller: sellerId,
    };

    console.log(productData);

    // Add optional fields if they exist
    if (req.body.weight !== undefined) {
      productData.weight = req.body.weight; // Already a number from zod transform
    }

    if (dimensions) {
      productData.dimensions = {
        length: dimensions.length || 0,
        width: dimensions.width || 0,
        height: dimensions.height || 0,
      };
    }

    if (tags && tags.length > 0) {
      productData.tags = tags; // Already an array
    }

    // Handle isActive
    productData.isActive = req.body.isActive; // Already a boolean from zod transform

    console.log("Final product data:", productData);

    // Create product
    const product = await Product.create(productData);

    // Populate categories and seller info
    await product.populate([
      { path: "categories", select: "name slug" },
      { path: "seller", select: "firstName lastName email profileImage" },
    ]);

    res.status(201).json({
      status: "success",
      data: {
        product,
      },
    });
  } catch (error: any) {
    console.error("Create product error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        status: "failed",
        message: "Product with similar details already exists",
      });
    }

    res.status(500).json({
      status: "error",
      message: "Failed to create product",
    });
  }
};
// Update product
export const updateProduct = async (
  req: Request<{ id: string }, {}, UpdateProductInput>,
  res: Response,
) => {
  try {
    const { id } = req.params;
    const sellerId = (req as any).user?._id;

    // Find product
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        status: "failed",
        message: "Product not found",
      });
    }

    // Check if user owns the product
    if (product.seller.toString() !== sellerId?.toString()) {
      return res.status(403).json({
        status: "failed",
        message: "You can only update your own products",
      });
    }

    // Handle image updates
    let updatedImages: string[] = [...product.images];
    const files = req.files as Express.Multer.File[];

    // Get existing images that should be kept
    const existingImages = req.body.existingImages
      ? Array.isArray(req.body.existingImages)
        ? req.body.existingImages
        : [req.body.existingImages]
      : [];

    if (files && files.length > 0) {
      const uploadedImages = await imageUploadService.uploadImages(files);
      const newImageUrls = uploadedImages.map((img) => img.url);
      updatedImages = [...existingImages, ...newImageUrls];
    } else {
      updatedImages = existingImages;
    }

    // Update product data
    const updateData: any = { ...req.body };

    // Convert string values to appropriate types
    if (updateData.price) updateData.price = Number(updateData.price);
    if (updateData.quantity) updateData.quantity = Number(updateData.quantity);
    if (updateData.weight) updateData.weight = Number(updateData.weight);

    // Handle dimensions
    if (updateData.dimensions) {
      updateData.dimensions = {
        length: Number(updateData.dimensions.length) || 0,
        width: Number(updateData.dimensions.width) || 0,
        height: Number(updateData.dimensions.height) || 0,
      };
    }

    // Handle tags
    if (updateData.tags) {
      updateData.tags = Array.isArray(updateData.tags)
        ? updateData.tags
        : typeof updateData.tags === "string"
          ? updateData.tags.split(",").map((tag: string) => tag.trim())
          : [];
    }

    // Handle isActive
    if (updateData.isActive !== undefined) {
      updateData.isActive =
        updateData.isActive === true || updateData.isActive === "true";
    }

    // Update images
    updateData.images = updatedImages;

    // Remove existingImages from update data
    delete updateData.existingImages;

    // Update product
    Object.assign(product, updateData);
    await product.save();

    // Populate categories and seller info
    await product.populate([
      { path: "categories", select: "name slug" },
      { path: "seller", select: "firstName lastName email profileImage" },
    ]);

    res.status(200).json({
      status: "success",
      data: {
        product,
      },
    });
  } catch (error: any) {
    console.error("Update product error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to update product",
    });
  }
};

// Delete product
export const deleteProduct = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const { id } = req.params;
    const user = (req as any).user; // Get the full user object

    // Find product
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        status: "failed",
        message: "Product not found",
      });
    }

    // Check if user owns the product OR is an admin
    const isOwner = product.seller.toString() === user._id.toString();
    const isAdmin = user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        status: "failed",
        message:
          "You can only delete your own products (admins can delete any product)",
      });
    }

    // Delete images from Cloudinary
    const deletePromises = product.images.map(async (imageUrl) => {
      const publicId = imageUploadService.extractPublicIdFromUrl(imageUrl);
      if (publicId) {
        await imageUploadService.deleteImage(publicId);
      }
    });

    await Promise.all(deletePromises);

    // Delete product
    await product.deleteOne();

    res.status(200).json({
      status: "success",
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete product error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to delete product",
    });
  }
};

export const deleteProductAdmin = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const { id } = req.params;
    const admin = (req as any).user;

    // Find product
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        status: "failed",
        message: "Product not found",
      });
    }

    // Delete images from Cloudinary
    const deletePromises = product.images.map(async (imageUrl) => {
      const publicId = imageUploadService.extractPublicIdFromUrl(imageUrl);
      if (publicId) {
        await imageUploadService.deleteImage(publicId);
      }
    });

    await Promise.all(deletePromises);

    // Delete product
    await product.deleteOne();

    console.log(`Product ${id} deleted by ADMIN ${admin._id}`);

    res.status(200).json({
      status: "success",
      message: "Product deleted successfully by admin",
    });
  } catch (error) {
    console.error("Admin delete product error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to delete product",
    });
  }
};

// Get all products with filtering, sorting, pagination
export const getProducts = async (
  req: Request<{}, {}, {}, QueryParams>,
  res: Response,
) => {
  try {
    // Build query
    const queryObj = { ...req.query };
    const excludedFields = [
      "page",
      "limit",
      "sort",
      "fields",
      "search",
      "sellerSearch",
      "minRating",
    ];
    excludedFields.forEach((field) => delete queryObj[field]);

    // Normalize category filters and ignore invalid values such as "undefined"
    const rawCategories =
      (req.query.categories as string | undefined) ||
      (req.query.category as string | undefined);
    delete (queryObj as any).categories;
    delete (queryObj as any).category;

    if (
      rawCategories &&
      rawCategories !== "undefined" &&
      rawCategories !== "null"
    ) {
      const categoryIds = rawCategories
        .split(",")
        .map((item) => item.trim())
        .filter((item) => mongoose.Types.ObjectId.isValid(item));

      if (categoryIds.length > 0) {
        queryObj.categories =
          categoryIds.length === 1 ? categoryIds[0] : { $in: categoryIds };
      }
    }

    // Partial search on product fields (supports prefix like "Kas")
    const productSearchRaw = req.query.search as string | undefined;
    if (
      productSearchRaw &&
      productSearchRaw !== "undefined" &&
      productSearchRaw !== "null"
    ) {
      const normalizedProductSearch = productSearchRaw.trim();
      if (normalizedProductSearch) {
        const productRegex = new RegExp(escapeRegex(normalizedProductSearch), "i");
        queryObj.$or = [
          { name: productRegex },
          { description: productRegex },
          { tags: productRegex },
        ];
      }
    }

    // Partial search by seller name/email
    const sellerSearchRaw = req.query.sellerSearch as string | undefined;
    if (
      sellerSearchRaw &&
      sellerSearchRaw !== "undefined" &&
      sellerSearchRaw !== "null"
    ) {
      const normalizedSellerSearch = sellerSearchRaw.trim();
      if (normalizedSellerSearch) {
        const sellerRegex = new RegExp(escapeRegex(normalizedSellerSearch), "i");
        const matchedSellers = await User.find({
          $or: [
            { firstName: sellerRegex },
            { lastName: sellerRegex },
            { email: sellerRegex },
            {
              $expr: {
                $regexMatch: {
                  input: { $concat: ["$firstName", " ", "$lastName"] },
                  regex: escapeRegex(normalizedSellerSearch),
                  options: "i",
                },
              },
            },
          ],
        }).select("_id");

        queryObj.seller = { $in: matchedSellers.map((seller) => seller._id) };
      }
    }

    if (req.query.minRating !== undefined) {
      const minRating = Number(req.query.minRating);
      if (Number.isFinite(minRating) && minRating >= 0 && minRating <= 5) {
        queryObj.ratingsAverage = { $gte: minRating };
      }
    }

    // Only show active products
    queryObj.isActive = true;

    // Build query
    let query = Product.find(queryObj);

    // Sorting
    if (req.query.sort) {
      const sortBy = req.query.sort.split(",").join(" ");
      query = query.sort(sortBy);
    } else {
      query = query.sort("-createdAt"); // Default: newest first
    }

    // Field limiting
    if (req.query.fields) {
      const fields = (req.query.fields as string).split(",").join(" ");
      query = query.select(fields) as any; // Type assertion
    } else {
      query = query.select("-__v") as any; // Type assertion
    }

    // Pagination
    // const page = parseInt(String(req.query.page)) || 1;
    // const limit = parseInt(String(req.query.limit)) || 20;
    const page = parseInt(req.query.page as unknown as string) || 1;
    const limit = parseInt(req.query.limit as unknown as string) || 20;
    const skip = (page - 1) * limit;

    query = query.skip(skip).limit(limit);

    // Populate categories and seller
    query = query.populate([
      { path: "categories", select: "name slug" },
      { path: "seller", select: "firstName lastName email profileImage" },
      // { path: "reviews", select: "firstName lastName" },
    ]);

    // Execute query
    const products = await query;

    // Get total count for pagination
    const total = await Product.countDocuments(queryObj);

    res.status(200).json({
      status: "success",
      results: products.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: {
        products,
      },
    });
  } catch (error) {
    console.error("Get products error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch products",
    });
  }
};

// Get single product
export const getProduct = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id).populate([
      { path: "categories", select: "name slug" },
      { path: "seller", select: "firstName lastName email profileImage" },
    ]);

    if (!product) {
      return res.status(404).json({
        status: "failed",
        message: "Product not found",
      });
    }

    // Only show if active (unless owner or admin)
    if (
      !product.isActive &&
      (req as any).user?._id.toString() !== product.seller._id.toString()
    ) {
      return res.status(404).json({
        status: "failed",
        message: "Product not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: {
        product,
      },
    });
  } catch (error) {
    console.error("Get product error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch product",
    });
  }
};

// Get products by category
export const getProductsByCategory = async (
  req: Request<{ categoryId: string }, {}, {}, QueryParams>,
  res: Response,
) => {
  try {
    const { categoryId } = req.params;

    // Check if category exists
    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({
        status: "failed",
        message: "Category not found",
      });
    }

    // Build query
    const queryObj = { ...req.query };
    delete queryObj.search;

    // Filter by category and active status
    queryObj.categories = categoryId;
    queryObj.isActive = true;

    let query = Product.find(queryObj);

    // Sorting
    query = query.sort("-createdAt");

    // Pagination
    const page = parseInt(req.query.page as unknown as string) || 1;
    const limit = parseInt(req.query.limit as unknown as string) || 20;
    const skip = (page - 1) * limit;

    query = query.skip(skip).limit(limit);

    // Populate
    query = query.populate([
      { path: "categories", select: "name slug" },
      { path: "seller", select: "firstName lastName email profileImage" },
    ]);

    const products = await query;
    const total = await Product.countDocuments(queryObj);

    res.status(200).json({
      status: "success",
      results: products.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: {
        products,
        category,
      },
    });
  } catch (error) {
    console.error("Get category products error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch category products",
    });
  }
};

// Get products by current seller
export const getProductsBySeller = async (
  req: Request<{}, {}, {}, QueryParams>,
  res: Response,
) => {
  try {
    const sellerId = (req as any).user?._id;

    // Build query
    const queryObj = { ...req.query };
    const excludedFields = ["page", "limit", "sort", "fields", "search"];
    excludedFields.forEach((field) => delete queryObj[field]);

    // Filter by seller
    queryObj.seller = sellerId;

    let query = Product.find(queryObj);

    // Sorting
    if (req.query.sort) {
      const sortBy = req.query.sort.split(",").join(" ");
      query = query.sort(sortBy);
    } else {
      query = query.sort("-createdAt");
    }

    // Pagination
    const page = parseInt(req.query.page as unknown as string) || 1;
    const limit = parseInt(req.query.limit as unknown as string) || 20;
    const skip = (page - 1) * limit;

    query = query.skip(skip).limit(limit);

    // Populate categories
    query = query.populate("categories", "name slug");

    const products = await query;
    const total = await Product.countDocuments(queryObj);

    res.status(200).json({
      status: "success",
      results: products.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: {
        products,
      },
    });
  } catch (error) {
    console.error("Get seller products error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch your products",
    });
  }
};
