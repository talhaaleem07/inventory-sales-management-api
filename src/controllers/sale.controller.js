const saleService = require("../services/sale.service");
const { exportToCSV } = require("../utils/csvExporter");
const { successResponse, paginatedResponse } = require("../utils/response");

const createSale = async (req, res, next) => {
  try {
    const sale = await saleService.createSale(req.body, req.user._id);
    return successResponse(res, 201, "Sale created successfully", sale);
  } catch (err) {
    next(err);
  }
};

const getSales = async (req, res, next) => {
  try {
    const options = {
      page: req.query.page,
      limit: req.query.limit,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      sort: req.query.sort
    };

    const result = await saleService.getAllSales(options);
    
    return paginatedResponse(
      res, 
      200, 
      "Sales retrieved successfully", 
      result.sales, 
      result.pagination
    );
  } catch (err) {
    next(err);
  }
};

const getSale = async (req, res, next) => {
  try {
    const sale = await saleService.getSaleById(req.params.id);
    return successResponse(res, 200, "Sale retrieved successfully", sale);
  } catch (err) {
    next(err);
  }
};

// CSV Export
const exportSalesCSV = async (req, res, next) => {
  try {
    const options = {
      startDate: req.query.startDate,
      endDate: req.query.endDate
    };

    const data = await saleService.getSalesForExport(options);

    const fields = [
      "date",
      "productName",
      "sku",
      "quantity",
      "sellingPrice",
      "totalAmount",
      "profit",
      "soldBy"
    ];

    const csv = exportToCSV(data, fields);

    res.header("Content-Type", "text/csv");
    res.attachment("sales-report.csv");
    res.send(csv);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createSale,
  getSales,
  getSale,
  exportSalesCSV
};
