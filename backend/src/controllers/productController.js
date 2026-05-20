import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import Product from "../models/Product.js";

export const getProducts = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 12;
  const skip = (page - 1) * limit;

  const query = {};

  if (req.query.admin !== "true") query.isActive = true;
  if (req.query.category) query.category = req.query.category;
  if (req.query.brand) query.brand = new RegExp(req.query.brand, "i");
  if (req.query.featured) query.isFeatured = true;
  if (req.query.inStock === "true") query.stock = { $gt: 0 };

  if (req.query.search) {
    query.$or = [
      { name: new RegExp(req.query.search, "i") },
      { brand: new RegExp(req.query.search, "i") },
      { model: new RegExp(req.query.search, "i") },
      { description: new RegExp(req.query.search, "i") },
      { tags: new RegExp(req.query.search, "i") },
    ];
  }

  if (req.query.minPrice || req.query.maxPrice) {
    query.$expr = { $and: [] };

    const effectivePrice = {
      $cond: [{ $gt: ["$discountPrice", 0] }, "$discountPrice", "$price"],
    };

    if (req.query.minPrice) {
      query.$expr.$and.push({
        $gte: [effectivePrice, Number(req.query.minPrice)],
      });
    }

    if (req.query.maxPrice) {
      query.$expr.$and.push({
        $lte: [effectivePrice, Number(req.query.maxPrice)],
      });
    }
  }

  let sort = { createdAt: -1 };

  if (req.query.sort === "price-asc") {
    sort = { discountPrice: 1, price: 1 };
  }

  if (req.query.sort === "price-desc") {
    sort = { discountPrice: -1, price: -1 };
  }

  if (req.query.sort === "name") {
    sort = { name: 1 };
  }

  if (req.query.sort === "popular") {
    sort = { reviewCount: -1, rating: -1 };
  }

  const [products, total, brands] = await Promise.all([
    Product.find(query)
      .populate("category", "name slug")
      .sort(sort)
      .skip(skip)
      .limit(limit),

    Product.countDocuments(query),

    Product.distinct(
      "brand",
      req.query.admin === "true" ? {} : { isActive: true },
    ),
  ]);

  res.json({
    success: true,
    data: products,
    page,
    pages: Math.ceil(total / limit) || 1,
    total,
    brands: brands.sort(),
  });
});

export const getProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const query = mongoose.Types.ObjectId.isValid(id)
    ? { _id: id }
    : { slug: id };

  const product = await Product.findOne(query).populate(
    "category",
    "name slug",
  );

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  res.json({
    success: true,
    data: product,
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);

  res.status(201).json({
    success: true,
    data: product,
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  res.json({
    success: true,
    data: product,
  });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  res.json({
    success: true,
    message: "Product deleted",
  });
});

export const createProductReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;

  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  const alreadyReviewed = product.reviews.find(
    (r) => r.user?.toString() === req.user._id.toString(),
  );

  if (alreadyReviewed) {
    res.status(400);
    throw new Error("You already reviewed this product");
  }

  product.reviews.push({
    user: req.user._id,
    name: req.user.name,
    rating: Number(rating),
    comment,
  });

  product.reviewCount = product.reviews.length;

  product.rating =
    product.reviews.reduce((sum, r) => sum + r.rating, 0) /
    product.reviews.length;

  await product.save();

  res.status(201).json({
    success: true,
    message: "Review added",
  });
});
