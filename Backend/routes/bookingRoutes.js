
const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
    createBooking,
    getMyBookings,
    cancelBooking,
    getProviderBookings,
    updateBookingStatus
} = require("../controllers/bookingController");

const router = express.Router();

router.use(authMiddleware);

// Customer routes
router.post(
    "/",
    roleMiddleware("customer"),
    createBooking
);

router.get(
    "/my",
    roleMiddleware("customer"),
    getMyBookings
);

router.patch(
    "/:id/cancel",
    roleMiddleware("customer"),
    cancelBooking
);

// Provider routes
router.get(
    "/provider",
    roleMiddleware("provider"),
    getProviderBookings
);

router.patch(
    "/:id/status",
    roleMiddleware("provider"),
    updateBookingStatus
);

module.exports = router;
