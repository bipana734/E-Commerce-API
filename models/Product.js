
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Product name is required."],
        trim: true,
        minlength: [2, "Product name must be at least 2 characters."]
    },

    price: {
        type: Number,
        required: [true, "Product price is required."],
        min: [0, "Price cannot be negative."]
    },

    description: {
        type: String,
        default: "",
        trim: true
    },

    category: {
        type: String,
        default: "General",
        trim: true
    },

    stock: {
        type: Number,
        default: 0,
        min: [0, "Stock cannot be negative."],
        validate: {
            validator: Number.isInteger,
            message: "Stock must be a whole number."
        }
    }
});

const Product = mongoose.model("Product", productSchema);

module.exports = Product;