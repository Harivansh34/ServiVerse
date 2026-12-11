
const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
    createReview,
    getProviderReviews
} = require("../controllers/reviewController");

const router = express.Router();

// Public: View provider reviews
router.get("/provider/:providerId", getProviderReviews);

// Customer: Submit a review
router.post(
    "/",
    authMiddleware,
    roleMiddleware("customer"),
    createReview
);

module.exports = router;
