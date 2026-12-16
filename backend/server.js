const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const Product = require("./models/Product");
const Review = require("./models/Review");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
    res.send("ZANBAS Backend is Running!");
});

// GET all products (supports ?category=)
app.get("/api/products", async (req, res) => {
    try {
        const filter = {};
        if (req.query.category) filter.category = req.query.category;

        const products = await Product.find(filter);
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET product by ID
app.get("/api/products/:id", async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json(product);

    } catch (error) {
        res.status(400).json({
            message: "Invalid product ID"
        });
    }
});

// POST - Add new product
app.post("/api/products", async (req, res) => {
    try {
        const newProduct = new Product(req.body);

        const savedProduct = await newProduct.save();

        res.status(201).json(savedProduct);

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
// PUT - Update product
app.put("/api/products/:id", async (req, res) => {
    try {
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json(updatedProduct);

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
// DELETE - Delete product
app.delete("/api/products/:id", async (req, res) => {
    try {
        const deletedProduct = await Product.findByIdAndDelete(req.params.id);

        if (!deletedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: "Invalid product ID"
        });
    }
});
// GET all reviews (supports ?product=<productId>)
app.get("/api/reviews", async (req, res) => {
    try {
        const filter = {};
        if (req.query.product) filter.product = req.query.product;

        const reviews = await Review.find(filter).populate("product");
        res.status(200).json(reviews);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
// POST - Add new review
app.post("/api/reviews", async (req, res) => {
    try {
        const newReview = new Review(req.body);

        const savedReview = await newReview.save();

        res.status(201).json(savedReview);

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB Connection Error:", error.message);
    });