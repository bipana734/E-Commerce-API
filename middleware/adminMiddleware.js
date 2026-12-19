
const adminMiddleware = (req, res, next) => {

    // Check whether the logged-in user is an admin
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            message: "Access denied. Admins only."
        });
    }

    // Allow the admin to continue
    next();
};

module.exports = adminMiddleware;
