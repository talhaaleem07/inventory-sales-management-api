const Sale = require("../models/Sale");
const Product = require("../models/Product");

/**
 * Create a new sale
 * @param {object} saleData - Sale data
 * @param {string} userId - User ID creating the sale
 */
const createSale = async (saleData, userId) => {
  let totalAmount = 0;
  let totalProfit = 0;

  for (const item of saleData.products) {
    const product = await Product.findById(item.product);
    if (!product) throw new Error("Product not found");

    if (product.quantity < item.quantity) {
      throw new Error(`Insufficient stock for ${product.name}`);
    }

    // Reduce stock
    product.quantity -= item.quantity;
    await product.save();

    totalAmount += item.sellingPrice * item.quantity;
    totalProfit += (item.sellingPrice - product.cost) * item.quantity;
  }

  const sale = await Sale.create({
    products: saleData.products,
    totalAmount,
    profit: totalProfit,
    soldBy: userId
  });

  return sale;
};

/**
 * Get all sales with pagination, date filtering, and sorting
 * @param {object} options - Query options
 */
const getAllSales = async (options = {}) => {
  const {
    page = 1,
    limit = 20,
    startDate,
    endDate,
    sort = "-createdAt"
  } = options;

  // Build filter query
  const filter = {};

  // Filter by date range
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // End of day
      filter.createdAt.$lte = end;
    }
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Execute query
  const sales = await Sale.find(filter)
    .populate("soldBy", "name email")
    .populate("products.product", "name sku")
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit))
    .select("-__v");

  // Get total count for pagination
  const totalItems = await Sale.countDocuments(filter);
  const totalPages = Math.ceil(totalItems / parseInt(limit));

  return {
    sales,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalItems,
      totalPages
    }
  };
};

/**
 * Get sale by ID
 * @param {string} id - Sale ID
 */
const getSaleById = async (id) => {
  const sale = await Sale.findById(id)
    .populate("soldBy", "name email")
    .populate("products.product", "name sku");

  if (!sale) throw new Error("Sale not found");
  return sale;
};

/**
 * Get sales data for CSV export
 * @param {object} options - Filter options
 */
const getSalesForExport = async (options = {}) => {
  const { startDate, endDate } = options;

  // Build filter query
  const filter = {};
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  const sales = await Sale.find(filter)
    .populate("soldBy", "name email")
    .populate("products.product", "name sku")
    .sort({ createdAt: -1 });

  const rows = [];

  sales.forEach((sale) => {
    sale.products.forEach((item) => {
      rows.push({
        date: sale.createdAt.toISOString().split("T")[0],
        productName: item.product.name,
        sku: item.product.sku,
        quantity: item.quantity,
        sellingPrice: item.sellingPrice,
        totalAmount: sale.totalAmount,
        profit: sale.profit,
        soldBy: sale.soldBy.name
      });
    });
  });

  return rows;
};

module.exports = {
  createSale,
  getAllSales,
  getSaleById,
  getSalesForExport
};
