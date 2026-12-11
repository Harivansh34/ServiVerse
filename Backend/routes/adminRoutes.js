
const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { getAllBookings } = require("../controllers/bookingController");

const {
    getAllUsers,
    updateUserBlockStatus,
    updateUserActiveStatus,
    getAllProviders,
    updateProviderVerification,
    getAllServices,
    createService,
    updateService,
    deleteService
} = require("../controllers/adminController");

const router = express.Router();

// Protect all admin routes
router.use(authMiddleware);
router.use(roleMiddleware("admin"));

// User management
router.get("/users", getAllUsers);
router.patch("/users/:id/block", updateUserBlockStatus);
router.patch("/users/:id/status", updateUserActiveStatus);

// Provider management
router.get("/providers", getAllProviders);
router.patch("/providers/:id/verify", updateProviderVerification);

// Service management
router.get("/services", getAllServices);
router.post("/services", createService);
router.put("/services/:id", updateService);
router.delete("/services/:id", deleteService);

// Booking management
router.get("/bookings", getAllBookings);


module.exports = router;
