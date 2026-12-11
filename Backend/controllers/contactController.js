
const Contact = require("../models/Contact");

const createContactMessage = async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();
        const cleanSubject = subject.trim();
        const cleanMessage = message.trim();

        if (cleanName.length > 100 || cleanEmail.length > 254 ||
            cleanSubject.length > 150 || cleanMessage.length > 5000) {
            return res.status(400).json({
                success: false,
                message: "One or more fields exceed the allowed length."
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        if (cleanMessage.length < 10) {
            return res.status(400).json({
                success: false,
                message: "Your message must be at least 10 characters."
            });
        }

        const contact = await Contact.create({
            name: cleanName,
            email: cleanEmail,
            subject: cleanSubject,
            message: cleanMessage
        });

        return res.status(201).json({
            success: true,
            message: "Your message has been submitted successfully.",
            contactId: contact._id
        });
    } catch (error) {
        console.error("Contact submission error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit your message. Please try again later."
        });
    }
};

module.exports = { createContactMessage };
