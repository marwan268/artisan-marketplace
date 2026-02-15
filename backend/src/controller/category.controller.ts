// controllers/category.controller.ts
import type { Request, Response } from "express";

import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../schemas/category.schema.ts";
import { Category } from "../models/category.model.ts";
import { Product } from "../models/product.model.ts";

// Create category
export const createCategory = async (
  req: Request<{}, {}, CreateCategoryInput>,
  res: Response,
) => {
  try {
    const category = await Category.create({
      name: req.body.name,
      isActive: req.body.isActive,
      ...(req.body.description && { description: req.body.description }),
    });

    res.status(201).json({
      status: "success",
      data: {
        category,
      },
    });
  } catch (error: any) {
    console.error("Create category error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        status: "failed",
        message: "Category with this name or slug already exists",
      });
    }

    res.status(500).json({
      status: "error",
      message: "Failed to create category",
    });
  }
};

// Update category
export const updateCategory = async (
  req: Request<{ id: string }, {}, UpdateCategoryInput>,
  res: Response,
) => {
  try {
    const { id } = req.params;

    const category = await Category.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!category) {
      return res.status(404).json({
        status: "failed",
        message: "Category not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: {
        category,
      },
    });
  } catch (error: any) {
    console.error("Update category error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        status: "failed",
        message: "Category with this name or slug already exists",
      });
    }

    res.status(500).json({
      status: "error",
      message: "Failed to update category",
    });
  }
};

// Delete category
export const deleteCategory = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const { id } = req.params;

    // Check if category has products
    const productsCount = await Product.countDocuments({ categories: id });

    if (productsCount > 0) {
      return res.status(400).json({
        status: "failed",
        message: "Cannot delete category with products. Remove products first.",
      });
    }

    const category = await Category.findByIdAndDelete(id);

    if (!category) {
      return res.status(404).json({
        status: "failed",
        message: "Category not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error("Delete category error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to delete category",
    });
  }
};

// Get all categories
export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await Category.find({ isActive: true }).sort("name");

    res.status(200).json({
      status: "success",
      results: categories.length,
      data: {
        categories,
      },
    });
  } catch (error) {
    console.error("Get categories error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch categories",
    });
  }
};

// Get single category
export const getCategory = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        status: "failed",
        message: "Category not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: {
        category,
      },
    });
  } catch (error) {
    console.error("Get category error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch category",
    });
  }
};

// Get products in category
export const getCategoryProducts = async (
  req: Request<{ id: string }, {}, {}, { page?: string; limit?: string }>,
  res: Response,
) => {
  try {
    const { id } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    // Check if category exists
    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({
        status: "failed",
        message: "Category not found",
      });
    }

    // Get products in this category
    const products = await Product.find({
      categories: id,
      isActive: true,
    })
      .skip(skip)
      .limit(limit)
      .populate("seller", "firstName lastName")
      .sort("-createdAt");

    const total = await Product.countDocuments({
      categories: id,
      isActive: true,
    });

    res.status(200).json({
      status: "success",
      results: products.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: {
        category,
        products,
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
