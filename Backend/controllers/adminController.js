const Booking = require("../models/Booking");
const mongoose = require("mongoose");
const User = require("../models/User");
const Provider = require("../models/Provider");
const Service = require("../models/Service");

// Get all users
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: users.length,
            users
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch users",
            error: error.message
        });
    }
};

// Block or unblock user
const updateUserBlockStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { isBlocked } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        if (typeof isBlocked !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isBlocked must be true or false"
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.role === "admin" || user._id.toString() === req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You cannot modify an admin account"
            });
        }

        user.isBlocked = isBlocked;
        await user.save();

        return res.status(200).json({
            success: true,
            message: isBlocked
                ? "User blocked successfully"
                : "User unblocked successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isBlocked: user.isBlocked,
                isActive: user.isActive
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update user block status",
            error: error.message
        });
    }
};

// Deactivate or reactivate user
const updateUserActiveStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { isActive } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive must be true or false"
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.role === "admin" || user._id.toString() === req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You cannot modify an admin account"
            });
        }

        user.isActive = isActive;
        await user.save();

        return res.status(200).json({
            success: true,
            message: isActive
                ? "User account activated successfully"
                : "User account deactivated successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive,
                isBlocked: user.isBlocked
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update user account status",
            error: error.message
        });
    }
};



// Get all providers
const getAllProviders = async (req, res) => {
    try {
        const providers = await Provider.find()
            .populate("userId", "name email phone role")
            .populate("services", "name category")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: providers.length,
            providers
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch providers",
            error: error.message
        });
    }
};

// Verify or unverify provider
const updateProviderVerification = async (req, res) => {
    try {
        const { id } = req.params;
        const { verified } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid provider ID"
            });
        }

        if (typeof verified !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "verified must be true or false"
            });
        }

        const provider = await Provider.findById(id);

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider not found"
            });
        }

        provider.verified = verified;
        await provider.save();

        return res.status(200).json({
            success: true,
            message: verified
                ? "Provider verified successfully"
                : "Provider verification removed successfully",
            provider: {
                id: provider._id,
                userId: provider.userId,
                verified: provider.verified
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update provider verification",
            error: error.message
        });
    }
};


const getAllServices = async (req, res) => {
    try {
        const services = await Service.find().sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: services.length,
            services
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch services",
            error: error.message
        });
    }
};

// Create service
const createService = async (req, res) => {
    try {
        const { name, description, category, image } = req.body;

        if (!name || !description || !category) {
            return res.status(400).json({
                success: false,
                message: "Name, description and category are required"
            });
        }

        const existingService = await Service.findOne({
            name: name.trim()
        });

        if (existingService) {
            return res.status(409).json({
                success: false,
                message: "Service already exists"
            });
        }

        const service = await Service.create({
            name: name.trim(),
            description,
            category,
            image: image || ""
        });

        return res.status(201).json({
            success: true,
            message: "Service created successfully",
            service
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create service",
            error: error.message
        });
    }
};

// Update service
const updateService = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, category, image } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID"
            });
        }

        const service = await Service.findById(id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found"
            });
        }

        if (name !== undefined) service.name = name.trim();
        if (description !== undefined) service.description = description;
        if (category !== undefined) service.category = category;
        if (image !== undefined) service.image = image;

        await service.save();

        return res.status(200).json({
            success: true,
            message: "Service updated successfully",
            service
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update service",
            error: error.message
        });
    }
};

// Delete service
const deleteService = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID"
            });
        }

        const service = await Service.findById(id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found"
            });
        }

        // Prevent deletion if providers or bookings use this service
        const providerUsingService = await Provider.exists({
            services: id
        });

        const bookingUsingService = await Booking.exists({
            serviceId: id
        });

        if (providerUsingService || bookingUsingService) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete a service that is linked to providers or bookings"
            });
        }

        await Service.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Service deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete service",
            error: error.message
        });
    }
};


module.exports = {
    getAllUsers,
    updateUserBlockStatus,
    updateUserActiveStatus,
    getAllProviders,
    updateProviderVerification,
    getAllServices,
    createService,
    updateService,
    deleteService
};