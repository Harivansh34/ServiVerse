
const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
    createProviderProfile,
    getMyProviderProfile,
    updateMyProviderProfile
} = require("../controllers/providerController");

const router = express.Router();

// Protect all provider routes
router.use(authMiddleware);
router.use(roleMiddleware("provider"));

// Provider profile management
router.post("/profile", createProviderProfile);
router.get("/profile", getMyProviderProfile);
router.put("/profile", updateMyProviderProfile);

module.exports = router;
