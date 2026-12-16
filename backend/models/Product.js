
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    productId: {
        type: String,
        required: true,
        unique: true
    },

    name: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    price: {
        type: Number,
        required: true
    },

    category: {
        type: String,
        required: true
    },

    brand: {
        type: String,
        required: true
    },

    image: {
        type: String,
        required: true
    },

    rating: {
        type: Number,
        default: 0
    },

    reviews: {
        type: Number,
        default: 0
    },

    stock: {
        type: Number,
        default: 10
    },

    tag: {
        type: String,
        default: ""
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Product", productSchema);

