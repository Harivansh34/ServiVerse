
const mongoose = require("mongoose");

const Review = require("../models/Review");
const Booking = require("../models/Booking");
const Provider = require("../models/Provider");

// CUSTOMER: Create a review for a completed booking
const createReview = async (req, res) => {
    try {
        const { bookingId, rating, comment } = req.body;

        if (!bookingId || rating === undefined) {
            return res.status(400).json({
                success: false,
                message: "Booking ID and rating are required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        if (
            typeof rating !== "number" ||
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            return res.status(400).json({
                success: false,
                message: "Rating must be an integer between 1 and 5"
            });
        }

        const booking = await Booking.findOne({
            _id: bookingId,
            customerId: req.user.id
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        if (booking.status !== "completed") {
            return res.status(400).json({
                success: false,
                message: "You can review only completed bookings"
            });
        }

        const existingReview = await Review.findOne({ bookingId });

        if (existingReview) {
            return res.status(409).json({
                success: false,
                message: "You have already reviewed this booking"
            });
        }

        const review = await Review.create({
            customerId: req.user.id,
            providerId: booking.providerId,
            bookingId,
            rating,
            comment: typeof comment === "string" ? comment.trim() : ""
        });

        await review.populate("customerId", "name profileImage");

        return res.status(201).json({
            success: true,
            message: "Review submitted successfully",
            review
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A review already exists for this booking"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to submit review",
            error: error.message
        });
    }
};

// PUBLIC: Get reviews and average rating for a provider
const getProviderReviews = async (req, res) => {
    try {
        const { providerId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(providerId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid provider ID"
            });
        }

        const provider = await Provider.findById(providerId);

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider not found"
            });
        }

        const reviews = await Review.find({ providerId })
            .populate("customerId", "name profileImage")
            .sort({ createdAt: -1 });

        const totalReviews = reviews.length;

        const averageRating = totalReviews
            ? Number((
                reviews.reduce((sum, review) => sum + review.rating, 0) /
                totalReviews
            ).toFixed(1))
            : 0;

        return res.status(200).json({
            success: true,
            totalReviews,
            averageRating,
            reviews
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch provider reviews",
            error: error.message
        });
    }
};

module.exports = {
    createReview,
    getProviderReviews
};
