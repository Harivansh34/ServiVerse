
const mongoose = require("mongoose");

const Booking = require("../models/Booking");
const Provider = require("../models/Provider");
const Service = require("../models/Service");

// CUSTOMER: Create a booking
const createBooking = async (req, res) => {
    try {
        const { providerId, serviceId, date, time, address, description } = req.body;

        if (!providerId || !serviceId || !date || typeof time !== "string" || !time.trim() || typeof address !== "string" || !address.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid providerId, serviceId, date, time and address"
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(providerId) ||
            !mongoose.Types.ObjectId.isValid(serviceId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid provider or service ID"
            });
        }

        const bookingDate = new Date(date);

        if (Number.isNaN(bookingDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking date"
            });
        }

        if (bookingDate < new Date()) {
            return res.status(400).json({
                success: false,
                message: "Booking date cannot be in the past"
            });
        }

        const provider = await Provider.findById(providerId);

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider not found"
            });
        }

        if (!provider.verified) {
            return res.status(403).json({
                success: false,
                message: "This provider is not verified yet"
            });
        }

        const service = await Service.findById(serviceId);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found"
            });
        }

        if (!provider.services.some(id => id.toString() === serviceId)) {
            return res.status(400).json({
                success: false,
                message: "This provider does not offer the selected service"
            });
        }

        const booking = await Booking.create({
            customerId: req.user.id,
            providerId,
            serviceId,
            date: bookingDate,
            time,
            address,
            description: description || ""
        });

        await booking.populate([
            { path: "customerId", select: "name email phone" },
            { path: "providerId", populate: { path: "userId", select: "name email phone" } },
            { path: "serviceId", select: "name category" }
        ]);

        return res.status(201).json({
            success: true,
            message: "Booking created successfully",
            booking
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create booking",
            error: error.message
        });
    }
};

// CUSTOMER: Get own bookings
const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            customerId: req.user.id
        })
            .populate("serviceId", "name category image")
            .populate({
                path: "providerId",
                populate: { path: "userId", select: "name email phone" }
            })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch bookings",
            error: error.message
        });
    }
};

// CUSTOMER: Cancel own booking
const cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        const booking = await Booking.findOne({
            _id: id,
            customerId: req.user.id
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        if (!["pending", "accepted"].includes(booking.status)) {
            return res.status(400).json({
                success: false,
                message: "This booking cannot be cancelled"
            });
        }

        booking.status = "cancelled";
        await booking.save();

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            booking
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to cancel booking",
            error: error.message
        });
    }
};

// PROVIDER: Get bookings received by logged-in provider
const getProviderBookings = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            userId: req.user.id
        });

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider profile not found"
            });
        }

        const bookings = await Booking.find({
            providerId: provider._id
        })
            .populate("customerId", "name email phone")
            .populate("serviceId", "name category image")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch provider bookings",
            error: error.message
        });
    }
};

// PROVIDER: Update booking status
const updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        const allowedStatuses = ["accepted", "rejected", "completed"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be accepted, rejected or completed"
            });
        }

        const provider = await Provider.findOne({
            userId: req.user.id
        });

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider profile not found"
            });
        }

        const booking = await Booking.findOne({
            _id: id,
            providerId: provider._id
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        const validTransition =
            (booking.status === "pending" &&
                ["accepted", "rejected"].includes(status)) ||
            (booking.status === "accepted" && status === "completed");

        if (!validTransition) {
            return res.status(400).json({
                success: false,
                message: `Cannot change booking status from ${booking.status} to ${status}`
            });
        }

        booking.status = status;
        await booking.save();

        return res.status(200).json({
            success: true,
            message: `Booking ${status} successfully`,
            booking
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update booking status",
            error: error.message
        });
    }
};

// ADMIN: Get all bookings
const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate("customerId", "name email phone")
            .populate({
                path: "providerId",
                populate: { path: "userId", select: "name email phone" }
            })
            .populate("serviceId", "name category")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch bookings",
            error: error.message
        });
    }
};

module.exports = {
    createBooking,
    getMyBookings,
    cancelBooking,
    getProviderBookings,
    updateBookingStatus,
    getAllBookings
};
