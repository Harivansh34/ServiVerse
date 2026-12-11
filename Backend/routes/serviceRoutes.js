
const express = require("express");

const {
    getAllServices,
    getServiceById,
    getAllVerifiedProviders,
    getProvidersByService
} = require("../controllers/serviceController");

const router = express.Router();

// Public service discovery routes
router.get("/", getAllServices);

// Get all verified providers - keep this BEFORE /:id
router.get("/providers", getAllVerifiedProviders);

// Get providers for a particular service
router.get("/:id/providers", getProvidersByService);

// Get one service
router.get("/:id", getServiceById);

module.exports = router;
