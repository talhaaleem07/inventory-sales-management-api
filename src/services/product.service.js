const Product = require("../models/Product");

/**
 * Create a new product
 * @param {object} data - Product data
 */
const createProduct = async (data) => {
  const exists = await Product.findOne({ sku: data.sku });
  if (exists) throw new Error("Product SKU already exists");

  return await Product.create(data);
};

/**
 * Get all products with pagination, search, filter, and sort
 * @param {object} options - Query options
 */
const getAllProducts = async (options = {}) => {
  const {
    page = 1,
    limit = 10,
    search = "",
    category = "",
    minPrice,
    maxPrice,
    sort = "-createdAt"
  } = options;

  // Build filter query
  const filter = {};

  // Text search on name and SKU
  if (search) {
    filter.$text = { $search: search };
  }

  // Filter by category
  if (category) {
    filter.category = category;
  }

  // Filter by price range
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = parseFloat(minPrice);
    if (maxPrice !== undefined) filter.price.$lte = parseFloat(maxPrice);
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Execute query
  const products = await Product.find(filter)
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit))
    .select("-__v");

  // Get total count for pagination
  const totalItems = await Product.countDocuments(filter);
  const totalPages = Math.ceil(totalItems / parseInt(limit));

  return {
    products,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalItems,
      totalPages
    }
  };
};

/**
 * Get product by ID
 * @param {string} id - Product ID
 */
const getProductById = async (id) => {
  const product = await Product.findById(id);
  if (!product) throw new Error("Product not found");
  return product;
};

/**
 * Update product
 * @param {string} id - Product ID
 * @param {object} data - Update data
 */
const updateProduct = async (id, data) => {
  // If SKU is being updated, check if it already exists
  if (data.sku) {
    const existingSku = await Product.findOne({ 
      sku: data.sku, 
      _id: { $ne: id } 
    });
    if (existingSku) throw new Error("Product SKU already exists");
  }

  const product = await Product.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true
  });

  if (!product) throw new Error("Product not found");
  return product;
};

/**
 * Delete product
 * @param {string} id - Product ID
 */
const deleteProduct = async (id) => {
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw new Error("Product not found");
  return product;
};

/**
 * Get low stock products
 * @param {number} threshold - Stock threshold
 */
const getLowStockProducts = async (threshold) => {
  return await Product.find({
    $expr: { $lte: ["$quantity", "$lowStockThreshold"] }
  }).sort({ quantity: 1 });
};

/**
 * Get product categories
 */
const getProductCategories = async () => {
  return await Product.distinct("category");
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
  getProductCategories
};
