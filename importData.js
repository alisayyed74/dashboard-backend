const fs = require("fs");
const mongoose = require("mongoose");
const Data = require("./models/Data");
require("dotenv").config();

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

const importData = async () => {
  try {
    const jsonData = JSON.parse(fs.readFileSync("./jsondata.json", "utf-8"));

    // Numeric cast fix
   const data = jsonData.map(item => ({
  ...item,
  intensity: Number(item.intensity) || 0,
  likelihood: Number(item.likelihood) || 0,
  relevance: Number(item.relevance) || 0,
  sector: item.sector || "Unknown"  // empty sector ke liye default
}));


    await Data.deleteMany(); // old data remove
    await Data.insertMany(data);

    console.log("Data Imported Successfully");
    process.exit();
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

importData();
