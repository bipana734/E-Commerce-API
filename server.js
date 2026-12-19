
// ========================================
// 1. IMPORT PACKAGES AND MODELS
// ========================================
const adminMiddleware = require("./middleware/adminMiddleware");
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const connectDB = require("./db");
const crypto = require("crypto");
const mongoose = require("mongoose");

const Product = require("./models/Product");
const User = require("./models/User");
const Cart = require("./models/Cart");
const Order = require("./models/Order");
const verifyToken = require("./middleware/authMiddleware");

require("dotenv").config();


// ========================================
// 2. INITIALIZE EXPRESS
// ========================================

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(express.static("public"));

// ========================================
// 3. HOME ROUTE
// ========================================

app.get("/", (req, res) => {
    res.send("Welcome to E-Commerce API!");
});


// ========================================
// 4. PRODUCT ROUTES
// ========================================

// GET - Get all products
app.get("/products", async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// GET - Search products
app.get("/products/search", async (req, res) => {
    try {
        const searchName = req.query.name;

        if (!searchName) {
            return res.status(400).json({
                message: "Please provide a product name to search."
            });
        }

        const products = await Product.find({
            name: {
                $regex: searchName,
                $options: "i"
            }
        });

        res.json(products);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// GET - Get a single product by ID
app.get("/products/:id", async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found!"
            });
        }

        res.json(product);

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// POST - Add a new product
app.post("/products", verifyToken, adminMiddleware, async (req, res) => {
    try {
        const product = new Product(req.body);

        await product.save();

        res.status(201).json({
            message: "Product added successfully!",
            product: product
        });

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Product validation failed.",
                errors: Object.values(error.errors).map(err => err.message)
            });
        }

        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid product data."
            });
        }

        res.status(500).json({
            message: "Internal server error."
        });
    }
});

// PUT - Update a product
app.put("/products/:id",verifyToken, adminMiddleware, async (req, res) => {
    try {
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                message: "Product not found!"
            });
        }

        res.json({
            message: "Product updated successfully!",
            product: updatedProduct
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// DELETE - Delete a product
app.delete("/products/:id",verifyToken, adminMiddleware, async (req, res) => {
    try {
        const deletedProduct = await Product.findByIdAndDelete(
            req.params.id
        );

        if (!deletedProduct) {
            return res.status(404).json({
                message: "Product not found!"
            });
        }

        res.json({
            message: "Product deleted successfully!",
            product: deletedProduct
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// ========================================
// 5. CUSTOMER REGISTRATION
// ========================================
// ========================================
// USER REGISTRATION WITH VALIDATION
// ========================================

app.post("/auth/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required."
            });
        }

        // Validate name
        if (name.trim().length < 2) {
            return res.status(400).json({
                message: "Name must contain at least 2 characters."
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email.trim())) {
            return res.status(400).json({
                message: "Please provide a valid email address."
            });
        }

        // Validate password
        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check existing user
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered."
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create customer
        const newUser = new User({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            message: "Customer registered successfully!",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Internal server error."
        });
    }
});

// ========================================
// USER LOGIN WITH VALIDATION
// ========================================

app.post("/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email.trim())) {
            return res.status(400).json({
                message: "Please provide a valid email address."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find user
        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // Compare password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.json({
            message: "Login successful!",
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Internal server error."
        });
    }
});


 // ========================================
 // ADMIN LOGIN
 // ========================================

app.post("/admin/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Check required fields
        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password."
            });
        }

        // 2. Find admin by email and role
        const normalizedEmail = email.trim().toLowerCase();

        const admin = await User.findOne({
            email: normalizedEmail,
            role: "admin"
        });

        if (!admin) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // 3. Compare entered password with stored hash
        const isPasswordValid = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // 4. Generate admin JWT token
        const token = jwt.sign(
            {
                id: admin._id,
                role: admin.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        // 5. Send successful login response
        res.json({
            message: "Admin login successful!",
            token: token,
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});



// ========================================
// 7. PROTECTED CUSTOMER PROFILE
// ========================================

app.get("/auth/profile", verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        res.json({
            message: "Welcome to your profile!",
            user: user
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});



// ========================================
// ADD PRODUCT TO CART WITH VALIDATION
// ========================================

app.post("/cart/add", verifyToken, async (req, res) => {
    try {
        const { productId, quantity } = req.body;

        // Check required product ID
        if (!productId) {
            return res.status(400).json({
                message: "Product ID is required."
            });
        }

        // Validate MongoDB ObjectId
        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                message: "Invalid product ID."
            });
        }

        // Validate quantity
        if (
            !Number.isInteger(quantity) ||
            quantity < 1
        ) {
            return res.status(400).json({
                message: "Quantity must be a positive whole number."
            });
        }

        // Find product
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found."
            });
        }

        // Check available stock
        if (quantity > product.stock) {
            return res.status(400).json({
                message: `Only ${product.stock} items are available.`
            });
        }

        // Find customer's cart
        let cart = await Cart.findOne({
            user: req.user.id
        });

        // Create cart if it does not exist
        if (!cart) {
            cart = new Cart({
                user: req.user.id,
                items: []
            });
        }

        // Check if product already exists in cart
        const existingItem = cart.items.find(
            item => item.product.toString() === productId
        );

        if (existingItem) {
            if (existingItem.quantity + quantity > product.stock) {
                return res.status(400).json({
                    message: `Only ${product.stock} items are available.`
                });
            }

            existingItem.quantity += quantity;

        } else {
            cart.items.push({
                product: productId,
                quantity: quantity
            });
        }

        await cart.save();

        res.json({
            message: "Product added to cart successfully!",
            cart: cart
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// ========================================
// 9. VIEW CART AND CALCULATE TOTAL PRICE
// ========================================

app.get("/cart", verifyToken, async (req, res) => {
    try {
        // Find the logged-in customer's cart
        const cart = await Cart.findOne({
            user: req.user.id
        }).populate("items.product");

        // Check if cart exists
        if (!cart) {
            return res.json({
                message: "Your cart is empty.",
                items: [],
                totalPrice: 0
            });
        }

        // Calculate subtotal for each product
        let totalPrice = 0;

        const cartItems = cart.items.map(item => {
            const product = item.product;

            const subtotal = product.price * item.quantity;

            totalPrice += subtotal;

            return {
                productId: product._id,
                name: product.name,
                price: product.price,
                quantity: item.quantity,
                subtotal: subtotal
            };
        });

        // Send cart response
        res.json({
            message: "Cart retrieved successfully!",
            items: cartItems,
            totalPrice: totalPrice
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

    
// ========================================
// 10. REMOVE PRODUCT FROM CART
// ========================================

app.delete("/cart/remove/:productId", verifyToken, async (req, res) => {
    try {
        const { productId } = req.params;

        const cart = await Cart.findOne({
            user: req.user.id
        });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found."
            });
        }

        const initialLength = cart.items.length;

        cart.items = cart.items.filter(
            item => item.product.toString() !== productId
        );

        if (cart.items.length === initialLength) {
            return res.status(404).json({
                message: "Product not found in cart."
            });
        }

        await cart.save();

        res.json({
            message: "Product removed from cart successfully!",
            cart: cart
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// ========================================
// CLEAR CUSTOMER CART
// ========================================

app.delete("/cart/clear", verifyToken, async (req, res) => {
    try {
        const cart = await Cart.findOne({
            user: req.user.id
        });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found."
            });
        }

        cart.items = [];

        await cart.save();

        res.json({
            message: "Cart cleared successfully!"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// ========================================
// 11. CONNECT DATABASE AND START SERVER
// ========================================

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
});



 // ========================================
 // 12. CUSTOMER CHECKOUT
 // ========================================

app.post("/checkout", verifyToken, async (req, res) => {
    const session = await Product.startSession();

    try {
        let createdOrder;

        await session.withTransaction(async () => {

            // 1. Find the customer's cart
            const cart = await Cart.findOne({
                user: req.user.id
            }).session(session);

            if (!cart || cart.items.length === 0) {
                throw new Error("Your cart is empty.");
            }

            const orderItems = [];
            let totalPrice = 0;

            // 2. Check products and calculate total price
            for (const item of cart.items) {

                const product = await Product.findById(
                    item.product
                ).session(session);

                if (!product) {
                    throw new Error(
                        "A product in your cart no longer exists."
                    );
                }

                // Check stock availability without reducing stock
                if (product.stock < item.quantity) {
                    throw new Error(
                        `Insufficient stock for ${product.name}. Available stock: ${product.stock}`
                    );
                }

                // Calculate subtotal using current database price
                const subtotal = product.price * item.quantity;

                totalPrice += subtotal;

                // 3. Store product details in the order
                orderItems.push({
                    product: product._id,
                    name: product.name,
                    price: product.price,
                    quantity: item.quantity,
                    subtotal: subtotal
                });
            }

            // 4. Create and save the order
            const orders = await Order.create(
                [{
                    user: req.user.id,
                    items: orderItems,
                    totalPrice: totalPrice,
                    status: "pending",
                    paymentStatus: "pending"
                }],
                { session }
            );

            createdOrder = orders[0];

            // 5. Clear the customer's cart
            cart.items = [];
            await cart.save({ session });

        });

        // 6. Send successful checkout response
        res.status(201).json({
            message: "Checkout successful! Your order has been placed.",
            order: createdOrder
        });

    } catch (error) {

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Checkout validation failed.",
                errors: Object.values(error.errors).map(
                    err => err.message
                )
            });
        }

        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid checkout data."
            });
        }

        if (error.message === "Your cart is empty.") {
            return res.status(400).json({
                message: error.message
            });
        }

        if (
            error.message.includes("Insufficient stock")
        ) {
            return res.status(400).json({
                message: error.message
            });
        }

        console.error("Checkout error:", error);

        res.status(500).json({
            message: "Checkout failed due to a server error."
        });

    } finally {
        await session.endSession();
    }
});


app.post("/payment/esewa/initiate/:orderId", verifyToken, async (req, res) => {
    try {
        // Find the order belonging to the logged-in customer
        const order = await Order.findOne({
            _id: req.params.orderId,
            user: req.user.id
        });

        if (!order) {
            return res.status(404).json({
                message: "Order not found."
            });
        }

        if (order.paymentStatus === "paid") {
            return res.status(400).json({
                message: "This order is already paid."
            });
        }

        // Generate a unique transaction ID
        const transactionUuid = crypto.randomUUID();

        // Calculate the payment amount
        const amount = Number(order.totalPrice.toFixed(2));
        const taxAmount = 0;
        const productServiceCharge = 0;
        const productDeliveryCharge = 0;
        const totalAmount =
            amount + taxAmount + productServiceCharge + productDeliveryCharge;

        const productCode = process.env.ESEWA_PRODUCT_CODE;

        // Create the message that eSewa requires us to sign
        const message =
            `total_amount=${totalAmount},` +
            `transaction_uuid=${transactionUuid},` +
            `product_code=${productCode}`;

        // Generate HMAC-SHA256 signature
        const signature = crypto
            .createHmac("sha256", process.env.ESEWA_SECRET_KEY)
            .update(message)
            .digest("base64");

        // Save transaction details in the order
        order.transactionUuid = transactionUuid;
        order.paymentMethod = "eSewa";
        order.paymentStatus = "pending";
        await order.save();
        
        // Send payment details to the client
        res.json({
            message: "eSewa payment initiated.",
            paymentUrl: process.env.ESEWA_PAYMENT_URL,
            formData: {
                amount,
                tax_amount: taxAmount,
                total_amount: totalAmount,
                transaction_uuid: transactionUuid,
                product_code: productCode,
                product_service_charge: productServiceCharge,
                product_delivery_charge: productDeliveryCharge,
                success_url: `${process.env.APP_URL}/payment/esewa/success`,
                failure_url: `${process.env.APP_URL}/payment/esewa/failure`,
                signed_field_names: "total_amount,transaction_uuid,product_code",
                signature
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

function verifyEsewaSignature(responseData) {
    const signedFields = responseData.signed_field_names;

    if (!signedFields || !responseData.signature) {
        return false;
    }

    const fields = signedFields.split(",");

    // Make sure every signed field exists in the response.
    if (fields.some(field => responseData[field] === undefined)) {
        return false;
    }

    const message = fields
        .map(field => `${field}=${responseData[field]}`)
        .join(",");

    const expectedSignature = crypto
        .createHmac("sha256", process.env.ESEWA_SECRET_KEY)
        .update(message)
        .digest("base64");

    return expectedSignature === responseData.signature;
}

function verifyEsewaSignature(responseData) {
    const signedFields = responseData.signed_field_names;

    if (!signedFields || !responseData.signature) {
        return false;
    }

    const fields = signedFields.split(",");

    const requiredFields = [
        "status",
        "total_amount",
        "transaction_uuid",
        "product_code"
    ];

    if (!requiredFields.every(field => fields.includes(field))) {
        return false;
    }

    if (fields.some(field => responseData[field] === undefined)) {
        return false;
    }

    const message = fields
        .map(field => `${field}=${responseData[field]}`)
        .join(",");

    const expectedSignature = crypto
        .createHmac("sha256", process.env.ESEWA_SECRET_KEY)
        .update(message)
        .digest("base64");

    const actual = Buffer.from(responseData.signature);
    const expected = Buffer.from(expectedSignature);

    return actual.length === expected.length &&
        crypto.timingSafeEqual(actual, expected);
}


app.get("/payment/esewa/success", async (req, res) => {
    try {
        const encodedData = req.query.data;

        if (!encodedData) {
            return res.status(400).json({
                message: "Payment data is missing."
            });
        }

        // Decode eSewa's response
        const decodedData = JSON.parse(
            Buffer.from(encodedData, "base64").toString("utf8")
        );

        const {
            transaction_code,
            status,
            total_amount,
            transaction_uuid,
            product_code
        } = decodedData;
      
        // Verify eSewa response signature first
if (!verifyEsewaSignature(decodedData)) {
    return res.status(400).json({
        message: "Invalid eSewa payment signature."
    });
}


        if (status !== "COMPLETE") {
            return res.status(400).json({
                message: "Payment was not completed."
            });
        }

        // Find the matching order
        const order = await Order.findOne({
            transactionUuid: transaction_uuid,
            paymentMethod: "eSewa"
        });

        if (!order) {
            return res.status(404).json({
                message: "Order not found."
            });
        }

        if (order.paymentStatus === "paid") {
            return res.json({
                message: "Order is already paid."
            });
        }

        // Check amount and product code
        const receivedAmount = Number(
    String(total_amount).replace(/,/g, "")
);

if (
    receivedAmount !== Number(order.totalPrice) ||
    product_code !== process.env.ESEWA_PRODUCT_CODE
) {
    return res.status(400).json({
        message: "Payment details do not match the order."
    });
}
        
        {
            return res.status(400).json({
                message: "Payment details do not match the order."
            });
        }

        // Ask eSewa to verify the transaction
        const statusUrl = new URL(
            process.env.ESEWA_STATUS_URL
        );

        statusUrl.searchParams.set(
            "product_code",
            process.env.ESEWA_PRODUCT_CODE
        );

        statusUrl.searchParams.set(
            "total_amount",
            order.totalPrice.toFixed(2)
        );

        statusUrl.searchParams.set(
            "transaction_uuid",
            transaction_uuid
        );

        const verificationResponse = await fetch(statusUrl);

        const verificationData =
            await verificationResponse.json();

        const verifiedAmount = Number(
    String(verificationData.total_amount).replace(/,/g, "")
);

if (
    !verificationResponse.ok ||
    verificationData.status !== "COMPLETE" ||
    verificationData.transaction_uuid !== transaction_uuid ||
    verificationData.product_code !== process.env.ESEWA_PRODUCT_CODE ||
    verifiedAmount !== Number(order.totalPrice)
) {
    return res.status(400).json({
        message: "Payment verification failed.",
        verificationData
    });
}

        // Update order after successful verification
        order.paymentStatus = "paid";
        order.transactionCode = transaction_code;

        await order.save();

        res.json({
            message: "Payment verified successfully!",
            orderId: order._id,
            paymentStatus: order.paymentStatus
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


app.get("/payment/esewa/failure", async (req, res) => {
    try {
        const encodedData = req.query.data;

        if (encodedData) {
            const decodedData = JSON.parse(
                Buffer.from(encodedData, "base64").toString("utf8")
            );

            const order = await Order.findOne({
                transactionUuid: decodedData.transaction_uuid,
                paymentMethod: "eSewa"
            });

            if (order && order.paymentStatus !== "paid") {
                order.paymentStatus = "failed";
                await order.save();
            }
        }

        res.status(400).json({
            message: "Payment failed or was cancelled.",
            paymentStatus: "failed"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});






// ========================================
// 12. GET CUSTOMER ORDER HISTORY
// ========================================

app.get("/orders", verifyToken, async (req, res) => {
    try {
        // Find orders belonging to the logged-in customer
        const orders = await Order.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        if (orders.length === 0) {
            return res.json({
                message: "You have no orders yet.",
                orders: []
            });
        }

        res.json({
            message: "Orders retrieved successfully!",
            orders: orders
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

//admin  orders
app.get("/admin/orders", verifyToken, adminMiddleware, async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        res.json({
            message: "All orders retrieved successfully!",
            totalOrders: orders.length,
            orders: orders
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// ========================================
// ADMIN - UPDATE ORDER STATUS
// ========================================

app.put("/admin/orders/:id/status", verifyToken, adminMiddleware, async (req, res) => {
    try {
        const { status } = req.body;

        // Allowed order statuses
        const allowedStatuses = [
            "pending",
            "processing",
            "shipped",
            "delivered",
            "cancelled"
        ];

        // Check whether the provided status is valid
        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status.",
                allowedStatuses
            });
        }

        // Find the order and update its status
        const updatedOrder = await Order.findByIdAndUpdate(
            req.params.id,
            { status: status },
            {
                new: true,
                runValidators: true
            }
        );

        // Check if the order exists
        if (!updatedOrder) {
            return res.status(404).json({
                message: "Order not found."
            });
        }

        res.json({
            message: "Order status updated successfully!",
            order: updatedOrder
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});



// ========================================
// 13. GET SINGLE ORDER DETAILS
// ========================================

app.get("/orders/:id", verifyToken, async (req, res) => {
    try {
        // Find order by ID and customer ID
        const order = await Order.findOne({
            _id: req.params.id,
            user: req.user.id
        }).populate("items.product");

        if (!order) {
            return res.status(404).json({
                message: "Order not found."
            });
        }

        res.json({
            message: "Order details retrieved successfully!",
            order: order
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

