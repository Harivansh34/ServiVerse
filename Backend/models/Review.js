const mongoose= require("mongoose");

const reviewSchema= new mongoose.Schema({
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        required:true,
        ref: "User"
    },

    providerId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "Provider"
    },

    bookingId: {
        type: mongoose.Schema.Types.ObjectId,
        required:true,
        unique:true,
        ref: "Booking"
    },

    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },

    comment: {
        type: String,
        trim: true,
        default: ""
    }

},
{
    timestamps: true
});

const Review= mongoose.model("Review", reviewSchema);

module.exports= Review;