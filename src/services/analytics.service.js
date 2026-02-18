const Sale = require("../models/Sale");
const Product = require("../models/Product");

/**
 * Get dashboard summary with optional date range
 * @param {object} options - Query options
 */
const getSummary = async (options = {}) => {
  const { startDate, endDate } = options;

  // Build date filter
  const dateFilter = {};
  if (startDate || endDate) {
    dateFilter.createdAt = {};
    if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      dateFilter.createdAt.$lte = end;
    }
  }

  const totalSales = await Sale.countDocuments(dateFilter);
  const totalProducts = await Product.countDocuments();
  
  const salesData = await Sale.aggregate([
    ...(Object.keys(dateFilter).length > 0 ? [{ $match: dateFilter }] : []),
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: "$totalAmount" },
        totalProfit: { $sum: "$profit" }
      }
    }
  ]);

  const lowStockCount = await Product.countDocuments({
    $expr: { $lte: ["$quantity", "$lowStockThreshold"] }
  });

  return {
    totalSales,
    totalProducts,
    totalRevenue: salesData[0]?.totalRevenue || 0,
    totalProfit: salesData[0]?.totalProfit || 0,
    lowStockProducts: lowStockCount
  };
};

/**
 * Get daily sales analytics with optional date range
 * @param {object} options - Query options
 */
const getDailySales = async (options = {}) => {
  const { startDate, endDate } = options;

  // Default to last 30 days if no date range provided
  const start = startDate ? new Date(startDate) : (() => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date;
  })();

  const end = endDate ? (() => {
    const date = new Date(endDate);
    date.setHours(23, 59, 59, 999);
    return date;
  })() : new Date();

  const sales = await Sale.aggregate([
    {
      $match: {
        createdAt: { $gte: start, $lte: end }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
        },
        totalSales: { $sum: 1 },
        totalRevenue: { $sum: "$totalAmount" },
        totalProfit: { $sum: "$profit" }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  return sales.map(day => ({
    date: day._id,
    totalSales: day.totalSales,
    totalRevenue: day.totalRevenue,
    totalProfit: day.totalProfit
  }));
};

/**
 * Get monthly sales analytics (last 12 months)
 */
const getMonthlySales = async () => {
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

  const sales = await Sale.aggregate([
    {
      $match: {
        createdAt: { $gte: twelveMonthsAgo }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m", date: "$createdAt" }
        },
        totalSales: { $sum: 1 },
        totalRevenue: { $sum: "$totalAmount" },
        totalProfit: { $sum: "$profit" }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  return sales.map(month => ({
    month: month._id,
    totalSales: month.totalSales,
    totalRevenue: month.totalRevenue,
    totalProfit: month.totalProfit
  }));
};

/**
 * Get top selling products with optional date range and limit
 * @param {object} options - Query options
 */
const getTopProducts = async (options = {}) => {
  const { limit = 10, startDate, endDate } = options;

  // Build date filter
  const dateFilter = {};
  if (startDate || endDate) {
    dateFilter.createdAt = {};
    if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      dateFilter.createdAt.$lte = end;
    }
  }

  const topProducts = await Sale.aggregate([
    ...(Object.keys(dateFilter).length > 0 ? [{ $match: dateFilter }] : []),
    { $unwind: "$products" },
    {
      $group: {
        _id: "$products.product",
        totalQuantity: { $sum: "$products.quantity" },
        totalRevenue: {
          $sum: {
            $multiply: ["$products.quantity", "$products.sellingPrice"]
          }
        }
      }
    },
    {
      $sort: { totalQuantity: -1 }
    },
    {
      $limit: parseInt(limit)
    },
    {
      $lookup: {
        from: "products",
        localField: "_id",
        foreignField: "_id",
        as: "productDetails"
      }
    },
    {
      $unwind: "$productDetails"
    },
    {
      $project: {
        _id: 1,
        name: "$productDetails.name",
        sku: "$productDetails.sku",
        totalQuantity: 1,
        totalRevenue: 1
      }
    }
  ]);

  return topProducts;
};

/**
 * Get low stock products
 */
const getLowStockProducts = async () => {
  const lowStockProducts = await Product.find({
    $expr: { $lte: ["$quantity", "$lowStockThreshold"] }
  }).sort({ quantity: 1 });

  return lowStockProducts;
};

module.exports = {
  getSummary,
  getDailySales,
  getMonthlySales,
  getTopProducts,
  getLowStockProducts
};
