
const express = require("express");

const {
    registerUser,
    loginUser,
    getMe,
    updateMyProfile,
    removeProfileImage,
    forgotPassword,
    verifyResetOtp,
    resetPassword
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");
const uploadProfileImage = require("../middleware/uploadProfileImage");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-otp", verifyResetOtp);
router.post("/reset-password", resetPassword);

router.get("/me", authMiddleware, getMe);

router.put(
    "/profile",
    authMiddleware,
    uploadProfileImage.single("profileImage"),
    updateMyProfile
);

// Remove the logged-in user's profile photo.
router.delete(
    "/profile-image",
    authMiddleware,
    removeProfileImage
);

module.exports = router;
