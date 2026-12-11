
const mongoose = require("mongoose");

const Provider = require("../models/Provider");
const Service = require("../models/Service");

const validateServices = async (services) => {
    if (!Array.isArray(services)) return false;

    if (!services.every(id => mongoose.Types.ObjectId.isValid(id))) {
        return false;
    }

    const uniqueIds = [...new Set(services.map(id => id.toString()))];

    const existingServices = await Service.countDocuments({
        _id: { $in: uniqueIds }
    });

    return existingServices === uniqueIds.length;
};

const createProviderProfile = async (req, res) => {
    try {
        const { experience, description, location, services, price } = req.body;

        if (
            experience === undefined ||
            !description ||
            !location ||
            price === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide experience, description, location and price"
            });
        }

        if (
            typeof experience !== "number" ||
            !Number.isFinite(experience) ||
            experience < 0 ||
            typeof price !== "number" ||
            !Number.isFinite(price) ||
            price < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Experience and price must be valid non-negative numbers"
            });
        }

        if (services !== undefined && !(await validateServices(services))) {
            return res.status(400).json({
                success: false,
                message: "Services must be an array of valid existing service IDs"
            });
        }

        const existingProvider = await Provider.findOne({
            userId: req.user.id
        });

        if (existingProvider) {
            return res.status(409).json({
                success: false,
                message: "Provider profile already exists"
            });
        }

        const provider = await Provider.create({
            userId: req.user.id,
            experience,
            description,
            location,
            services: services
                ? [...new Set(services.map(id => id.toString()))]
                : [],
            price
        });

        return res.status(201).json({
            success: true,
            message: "Provider profile created successfully",
            provider
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create provider profile",
            error: error.message
        });
    }
};

const getMyProviderProfile = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            userId: req.user.id
        })
            .populate("userId", "name email phone address profileImage")
            .populate("services", "name category description image");

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider profile not found"
            });
        }

        return res.status(200).json({
            success: true,
            provider
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch provider profile",
            error: error.message
        });
    }
};

const updateMyProviderProfile = async (req, res) => {
    try {
        const { experience, description, location, services, price } = req.body;

        const provider = await Provider.findOne({
            userId: req.user.id
        });

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider profile not found"
            });
        }

        if (experience !== undefined) {
            if (
                typeof experience !== "number" ||
                !Number.isFinite(experience) ||
                experience < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Experience must be a valid non-negative number"
                });
            }

            provider.experience = experience;
        }

        if (price !== undefined) {
            if (
                typeof price !== "number" ||
                !Number.isFinite(price) ||
                price < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Price must be a valid non-negative number"
                });
            }

            provider.price = price;
        }

        if (description !== undefined) {
            if (typeof description !== "string" || !description.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Description cannot be empty"
                });
            }

            provider.description = description.trim();
        }

        if (location !== undefined) {
            if (typeof location !== "string" || !location.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Location cannot be empty"
                });
            }

            provider.location = location.trim();
        }

        if (services !== undefined) {
            if (!(await validateServices(services))) {
                return res.status(400).json({
                    success: false,
                    message: "Services must be an array of valid existing service IDs"
                });
            }

            provider.services = [
                ...new Set(services.map(id => id.toString()))
            ];
        }

        await provider.save();

        await provider.populate(
            "userId",
            "name email phone address profileImage"
        );

        await provider.populate(
            "services",
            "name category description image"
        );

        return res.status(200).json({
            success: true,
            message: "Provider profile updated successfully",
            provider
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update provider profile",
            error: error.message
        });
    }
};

module.exports = {
    createProviderProfile,
    getMyProviderProfile,
    updateMyProviderProfile
};
