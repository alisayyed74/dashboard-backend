const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const dataRoutes = require("./routes/dataRoutes");
const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin"); // admin routes

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/data", dataRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);



mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

app.get("/", (req, res) => {
  res.send("API Running...");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
