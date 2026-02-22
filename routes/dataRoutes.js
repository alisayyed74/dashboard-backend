const express = require("express");
const router = express.Router();
const Data = require("../models/Data");
const Order = require("../models/Order");

// =============================
// 📊 DASHBOARD API
// =============================
router.get("/dashboard", async (req, res) => {
  try {
    const { sector, country, year } = req.query;

    let matchStage = {};

    if (sector && sector !== "All") {
      matchStage.sector = sector;
    }

    if (country && country !== "All") {
      matchStage.country = country;
    }

    if (year && year !== "All") {
      matchStage.start_year = Number(year);
    }

    // Total Records
    const totalRecords = await Data.countDocuments(matchStage);

    // Average Metrics
    const averages = await Data.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          avgIntensity: { $avg: "$intensity" },
          avgLikelihood: { $avg: "$likelihood" },
          avgRelevance: { $avg: "$relevance" },
        },
      },
    ]);

    // Sector Chart
    const sectorChart = await Data.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$sector",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Country Chart
    const countryChart = await Data.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$country",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Year Chart
    const yearChart = await Data.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$start_year",
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      totalRecords,
      avgIntensity: averages[0]?.avgIntensity || 0,
      avgLikelihood: averages[0]?.avgLikelihood || 0,
      avgRelevance: averages[0]?.avgRelevance || 0,
      sectorChart,
      countryChart,
      yearChart,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =============================
// 📈 REPORT API (Advanced Analytics)
// =============================
router.get("/report", async (req, res) => {
  try {
    const { sector, country } = req.query;

    let matchStage = {};

    if (sector && sector !== "All") {
      matchStage.sector = sector;
    }

    if (country && country !== "All") {
      matchStage.country = country;
    }

    // Year Trend
    const yearTrend = await Data.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$start_year",
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Top Sector
    const topSector = await Data.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$sector",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 1 },
    ]);

    // Top Country
    const topCountry = await Data.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$country",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 1 },
    ]);

    res.json({
      yearTrend,
      topSector: topSector[0] || null,
      topCountry: topCountry[0] || null,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// =============================
// 💰 REVENUE API
// =============================
router.get("/revenue", async (req, res) => {
  try {
    const revenueData = await Data.aggregate([
      {
        $addFields: {
          revenue: {
            $multiply: [
              { $toDouble: "$intensity" },
              { $toDouble: "$likelihood" },
              { $toDouble: "$relevance" },
              1000,
            ],
          },
        },
      },
      {
        $group: {
          _id: "$start_year",
          totalRevenue: { $sum: "$revenue" },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    
 // Total Revenue Calculation
    const totalRevenue = revenueData.reduce(
      (sum, item) => sum + item.totalRevenue,
      0
    );

    res.json({
      totalRevenue,
      revenueTrend: revenueData,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/sales", async (req, res) => {
  try {
    // 📈 Monthly Sales Trend
    const salesTrend = await Order.aggregate([
      {
        $group: {
          _id: { $month: "$createdAt" },
          totalSales: { $sum: "$amount" }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // 📊 Summary Data
    const summary = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalSales: { $sum: "$amount" },
          totalOrders: { $sum: 1 },
          avgOrderValue: { $avg: "$amount" }
        }
      }
    ]);

    res.json({
      salesTrend,
      summary: summary[0] || {
        totalSales: 0,
        totalOrders: 0,
        avgOrderValue: 0
      }
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// =============================
// 🌱 SEED ORDERS
// =============================
router.get("/seed-orders", async (req, res) => {
  try {
    await Order.deleteMany(); // optional: purana data clear karega

    const dummyOrders = [
      { amount: 5000, category: "Electronics", createdAt: new Date("2024-01-10") },
      { amount: 8000, category: "Electronics", createdAt: new Date("2024-02-15") },
      { amount: 12000, category: "Clothing", createdAt: new Date("2024-03-12") },
      { amount: 7000, category: "Furniture", createdAt: new Date("2024-04-20") },
      { amount: 15000, category: "Clothing", createdAt: new Date("2024-05-05") },
      { amount: 10000, category: "Electronics", createdAt: new Date("2024-06-18") },
      { amount: 9000, category: "Furniture", createdAt: new Date("2024-07-22") }
    ];

    await Order.insertMany(dummyOrders);

    res.json({ message: "Dummy Orders Inserted Successfully 🚀" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Data Manageement APIs (CRUD for Orders)

router.get("/orders", async (req, res) => {
  try {
    const { page = 1, limit = 5, search = "" } = req.query;

    const query = {
      category: { $regex: search, $options: "i" }
    };

    const orders = await Order.find(query)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await Order.countDocuments(query);

    res.json({
      orders,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / limit)
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/orders", async (req, res) => {
  try {
    const { amount, category } = req.body;

    const newOrder = new Order({ amount, category });
    await newOrder.save();

    res.status(201).json(newOrder);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/orders/:id", async (req, res) => {
  try {
    const updated = await Order.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updated);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Daily Sales Trend
router.get("/days", async (req, res) => {
  try {
    const range = parseInt(req.query.range) || 7;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - range);

    const dailyTrend = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            day: { $dayOfMonth: "$createdAt" },
          },
          totalSales: { $sum: "$amount" },
          totalOrders: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 } },
    ]);

    const formattedData = dailyTrend.map((item) => ({
      date: `${item._id.day}/${item._id.month}/${item._id.year}`,
      totalSales: item.totalSales,
      totalOrders: item.totalOrders,
    }));

    res.json({ dailyTrend: formattedData });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

router.get("/country", async (req, res) => {
  try {
    const data = await Data.aggregate([
      {
        $match: {
          country: { $ne: "" }   // empty country hata do
        }
      },
      {
        $group: {
          _id: "$country",
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// {// Admin Dashboard Stats//}
router.get("/admin-stats", async (req, res) => {
  try {
    const totalRecords = await Data.countDocuments();

    const countries = await Data.distinct("country");
    const sectors = await Data.distinct("sector");

    res.json({
      totalRecords,
      totalCountries: countries.filter(c => c !== "").length,
      totalSectors: sectors.filter(s => s !== "").length
    });

  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});

// Recent Activities API
router.get("/recent-activities", async (req, res) => {
  try {
    // Agar real activity data store nahi hai, to dummy data use karenge
    const recentActivities = [
      { user: "Admin", action: "added new record", time: "10 min ago" },
      { user: "User1", action: "imported JSON", time: "30 min ago" },
      { user: "User2", action: "deleted record", time: "1 hour ago" },
      { user: "Admin", action: "updated sector info", time: "2 hours ago" }
    ];

    res.json(recentActivities);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;