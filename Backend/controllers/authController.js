
const User = require("../models/User");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const fs = require("fs");
const path = require("path");

const { hashPassword, comparePassword } = require("../utils/hashPassword");
const generateToken = require("../utils/generateToken");

const OTP_EXPIRY_MINUTES = 10;
const RESET_TOKEN_EXPIRY_MINUTES = 10;
const OTP_RESEND_SECONDS = 60;
const MAX_OTP_ATTEMPTS = 5;

const PROFILE_UPLOAD_DIRECTORY = path.join(
    __dirname,
    "../uploads/profiles"
);

const getUserDetails = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address || "",
    profileImage: user.profileImage || "",
    role: user.role
});

// Safely delete only profile images stored in the profiles upload directory.
const deleteProfileImageFile = async (imagePath) => {
    if (
        !imagePath ||
        typeof imagePath !== "string" ||
        !imagePath.startsWith("/uploads/profiles/")
    ) {
        return;
    }

    const filename = imagePath.slice("/uploads/profiles/".length);

    if (
        !filename ||
        filename !== path.basename(filename) ||
        filename.includes("..")
    ) {
        return;
    }

    const filePath = path.resolve(PROFILE_UPLOAD_DIRECTORY, filename);
    const allowedDirectory = path.resolve(PROFILE_UPLOAD_DIRECTORY);

    if (!filePath.startsWith(allowedDirectory + path.sep)) {
        return;
    }

    try {
        await fs.promises.unlink(filePath);
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.error("Profile image deletion error:", error.message);
        }
    }
};

const hashValue = (value) =>
    crypto.createHash("sha256").update(value).digest("hex");

const createEmailTransporter = () => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
        throw new Error("Email configuration is missing in Backend .env");
    }

    return nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_APP_PASSWORD
        }
    });
};

const sendPasswordResetEmail = async (email, otp) => {
    const transporter = createEmailTransporter();

    await transporter.sendMail({
        from: `"ServiVerse" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Your ServiVerse Password Reset OTP",
        text: `Your ServiVerse password reset OTP is ${otp}. It expires in ${OTP_EXPIRY_MINUTES} minutes. Do not share this OTP with anyone.`,
        html: `
            <div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:25px;border:1px solid #e5e7eb;border-radius:12px;">
                <h2 style="color:#2563eb;">ServiVerse</h2>
                <h3>Password Reset Request</h3>
                <p>Use the following OTP to reset your password:</p>
                <div style="font-size:30px;font-weight:bold;letter-spacing:8px;padding:15px;background:#f3f4f6;text-align:center;border-radius:8px;">
                    ${otp}
                </div>
                <p>This OTP expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
                <p>If you did not request this, you can ignore this email.</p>
            </div>
        `
    });
};

const registerUser = async (req, res) => {
    try {
        const { name, email, password, phone, role } = req.body;

        if (
            !name?.trim() ||
            !email?.trim() ||
            !password?.trim() ||
            !phone?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters"
            });
        }

        // Public registration is limited to customer and provider.
        const selectedRole = role || "customer";

        if (!["customer", "provider"].includes(selectedRole)) {
            return res.status(400).json({
                success: false,
                message: "Invalid account type selected"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        const hashedPassword = await hashPassword(password);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: phone.trim(),
            role: selectedRole
        });

        const token = generateToken(user);

        return res.status(201).json({
            success: true,
            message: "Account registered successfully",
            token,
            user: getUserDetails(user)
        });
    } catch (error) {
        console.log("Registration error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Server error during registration"
        });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email?.trim() || !password?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (user.isBlocked || !user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is currently unavailable. Please contact the administrator."
            });
        }

        const isPasswordCorrect = await comparePassword(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: getUserDetails(user)
        });
    } catch (error) {
        console.log("Login error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Server error during login"
        });
    }
};

const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            user: getUserDetails(user)
        });
    } catch (error) {
        console.log("Get profile error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching user"
        });
    }
};

const updateMyProfile = async (req, res) => {
    try {
        const { name, phone, address } = req.body;

        if (!name?.trim() || !phone?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name and phone number are required."
            });
        }

        const updates = {
            name: name.trim(),
            phone: phone.trim(),
            address: (address || "").trim()
        };

        if (req.file) {
            updates.profileImage = `/uploads/profiles/${req.file.filename}`;
        }

        const user = await User.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const oldProfileImage = user.profileImage;

        user.name = updates.name;
        user.phone = updates.phone;
        user.address = updates.address;

        if (req.file) {
            user.profileImage = updates.profileImage;
        }

        await user.save();

        // Delete the previous image only after the new profile is saved.
        if (req.file && oldProfileImage && oldProfileImage !== user.profileImage) {
            await deleteProfileImageFile(oldProfileImage);
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            user: getUserDetails(user)
        });
    } catch (error) {
        console.log("Update profile error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update profile."
        });
    }
};

// Remove the logged-in user's profile photo.
const removeProfileImage = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (!user.profileImage) {
            return res.status(200).json({
                success: true,
                message: "No profile photo is currently set.",
                user: getUserDetails(user)
            });
        }

        const oldProfileImage = user.profileImage;

        user.profileImage = "";

        await user.save();

        await deleteProfileImageFile(oldProfileImage);

        return res.status(200).json({
            success: true,
            message: "Profile photo removed successfully.",
            user: getUserDetails(user)
        });
    } catch (error) {
        console.log("Remove profile image error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to remove profile photo."
        });
    }
};

// Request a password reset OTP.
const forgotPassword = async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Please provide your registered email address."
            });
        }

        const user = await User.findOne({ email });

        // Do not reveal whether an email is registered.
        if (!user) {
            return res.status(200).json({
                success: true,
                message: "If an account exists with this email, a password reset OTP will be sent."
            });
        }

        const now = Date.now();

        if (
            user.passwordResetOtpLastSent &&
            now - user.passwordResetOtpLastSent.getTime() <
                OTP_RESEND_SECONDS * 1000
        ) {
            return res.status(429).json({
                success: false,
                message: "Please wait 60 seconds before requesting another OTP."
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        user.passwordResetOtpHash = hashValue(otp);
        user.passwordResetOtpExpires =
            new Date(now + OTP_EXPIRY_MINUTES * 60 * 1000);
        user.passwordResetOtpAttempts = 0;
        user.passwordResetOtpLastSent = new Date(now);

        user.passwordResetTokenHash = null;
        user.passwordResetTokenExpires = null;

        await user.save();

        try {
            await sendPasswordResetEmail(email, otp);
        } catch (emailError) {
            console.error("OTP email error:", emailError.message);

            user.passwordResetOtpHash = null;
            user.passwordResetOtpExpires = null;
            await user.save();

            return res.status(500).json({
                success: false,
                message: "Unable to send OTP email. Please check the email configuration and try again."
            });
        }

        return res.status(200).json({
            success: true,
            message: "If an account exists with this email, a password reset OTP will be sent."
        });
    } catch (error) {
        console.log("Forgot password error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to process your request."
        });
    }
};

// Verify OTP and issue a short-lived reset token.
const verifyResetOtp = async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const otp = String(req.body.otp || "").trim();

        if (!email || !/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email address and six-digit OTP."
            });
        }

        const user = await User.findOne({ email });

        if (!user || !user.passwordResetOtpHash) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired OTP."
            });
        }

        if (
            !user.passwordResetOtpExpires ||
            user.passwordResetOtpExpires.getTime() < Date.now()
        ) {
            user.passwordResetOtpHash = null;
            user.passwordResetOtpExpires = null;
            user.passwordResetOtpAttempts = 0;
            await user.save();

            return res.status(400).json({
                success: false,
                message: "OTP has expired. Please request a new one."
            });
        }

        if (user.passwordResetOtpAttempts >= MAX_OTP_ATTEMPTS) {
            user.passwordResetOtpHash = null;
            user.passwordResetOtpExpires = null;
            await user.save();

            return res.status(429).json({
                success: false,
                message: "Too many incorrect attempts. Please request a new OTP."
            });
        }

        if (hashValue(otp) !== user.passwordResetOtpHash) {
            user.passwordResetOtpAttempts += 1;
            await user.save();

            return res.status(400).json({
                success: false,
                message: "Incorrect OTP. Please try again."
            });
        }

        const resetToken = crypto.randomBytes(32).toString("hex");

        user.passwordResetOtpHash = null;
        user.passwordResetOtpExpires = null;
        user.passwordResetOtpAttempts = 0;
        user.passwordResetTokenHash = hashValue(resetToken);
        user.passwordResetTokenExpires =
            new Date(Date.now() + RESET_TOKEN_EXPIRY_MINUTES * 60 * 1000);

        await user.save();

        return res.status(200).json({
            success: true,
            message: "OTP verified successfully.",
            resetToken
        });
    } catch (error) {
        console.log("OTP verification error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to verify OTP."
        });
    }
};

// Reset password after successful OTP verification.
const resetPassword = async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const { resetToken, password } = req.body;

        if (!email || !resetToken || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields."
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters."
            });
        }

        const user = await User.findOne({
            email,
            passwordResetTokenHash: hashValue(resetToken),
            passwordResetTokenExpires: { $gt: new Date() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Password reset session is invalid or expired. Please verify your OTP again."
            });
        }

        user.password = await hashPassword(password);

        user.passwordResetTokenHash = null;
        user.passwordResetTokenExpires = null;
        user.passwordResetOtpHash = null;
        user.passwordResetOtpExpires = null;
        user.passwordResetOtpAttempts = 0;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. You can now log in."
        });
    } catch (error) {
        console.log("Reset password error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to reset password."
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getMe,
    updateMyProfile,
    removeProfileImage,
    forgotPassword,
    verifyResetOtp,
    resetPassword
};
