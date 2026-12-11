
const mongoose = require("mongoose");

const Service = require("../models/Service");
const Provider = require("../models/Provider");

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

const getServiceById = async (req, res) => {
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

        return res.status(200).json({
            success: true,
            service
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch service",
            error: error.message
        });
    }
};

const getAllVerifiedProviders = async (req, res) => {
    try {
        const providers = await Provider.find({
            verified: true
        })
            .populate("userId", "name email phone address profileImage")
            .populate("services", "name category")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            service: "All Providers",
            count: providers.length,
            providers
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch verified providers",
            error: error.message
        });
    }
};

const getProvidersByService = async (req, res) => {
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

        const providers = await Provider.find({
            services: id,
            verified: true
        })
            .populate("userId", "name email phone address profileImage")
            .populate("services", "name category")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            service: service.name,
            count: providers.length,
            providers
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch service providers",
            error: error.message
        });
    }
};

module.exports = {
    getAllServices,
    getServiceById,
    getAllVerifiedProviders,
    getProvidersByService
};
