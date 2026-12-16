
const mongoose = require("mongoose");
require("dotenv").config();

const Product = require("./models/Product");
const products = require("./data");

const seedProducts = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected!");

        await Product.deleteMany({});

        await Product.insertMany(products);

        console.log("10 Products Added Successfully!");

    } catch (error) {
        console.error("Seeding Error:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seedProducts();
