import type { Request, Response } from "express";
import { Category } from "../models/category.model.ts";

import { Product } from "../models/product.model.ts";
import type {
  CreateProductInput,
  UpdateProductInput,
} from "../schemas/product.schema.ts";
import type { QueryParams } from "../models/product.types.ts";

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

    // Check if categories exist
    const categories = await Category.find({
      _id: { $in: req.body.categories },
    });

    if (categories.length !== req.body.categories.length) {
      return res.status(400).json({
        status: "failed",
        message: "One or more categories not found",
      });
    }

    // Build product object safely
    // Prepare product data with proper typing
    const productData: any = {
      name: req.body.name,
      description: req.body.description,
      price: req.body.price,
      quantity: req.body.quantity,
      images: req.body.images,
      categories: req.body.categories,
      seller: sellerId,
    };

    if (req.body.weight !== undefined) {
      productData.weight = req.body.weight;
    }

    if (req.body.dimensions !== undefined) {
      // Ensure dimensions has all required properties
      productData.dimensions = {
        length: req.body.dimensions.length || 0,
        width: req.body.dimensions.width || 0,
        height: req.body.dimensions.height || 0,
      };
    }

    if (req.body.tags !== undefined) {
      productData.tags = req.body.tags;
    }

    if (req.body.isActive !== undefined) {
      productData.isActive = req.body.isActive;
    } else {
      productData.isActive = true; // Default
    }

    // Create product
    const product = await Product.create(productData);

    // Populate categories and seller info
    await product.populate([
      { path: "categories", select: "name slug" },
      { path: "seller", select: "firstName lastName email" },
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

    // Update product
    Object.assign(product, req.body);
    await product.save();

    // Populate categories and seller info
    await product.populate([
      { path: "categories", select: "name slug" },
      { path: "seller", select: "firstName lastName email" },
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
        message: "You can only delete your own products",
      });
    }

    // Soft delete (set isActive to false) or hard delete
    // Option 1: Soft delete
    // product.isActive = false;
    // await product.save();

    // Option 2: Hard delete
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

// Get all products with filtering, sorting, pagination
export const getProducts = async (
  req: Request<{}, {}, {}, QueryParams>,
  res: Response,
) => {
  try {
    // Build query
    const queryObj = { ...req.query };
    const excludedFields = ["page", "limit", "sort", "fields", "search"];
    excludedFields.forEach((field) => delete queryObj[field]);

    // Text search
    if (req.query.search) {
      queryObj.$text = { $search: req.query.search };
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
      { path: "seller", select: "firstName lastName" },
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
      { path: "seller", select: "firstName lastName email" },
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
      { path: "seller", select: "firstName lastName" },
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
