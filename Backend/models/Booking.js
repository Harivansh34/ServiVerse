const mongoose=require("mongoose");

const bookingSchema= new mongoose.Schema({
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "User"
    },

    providerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Provider",
        required: true
    },

    serviceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
        required:true
    },

    description: {
        type: String,
        trim:true,
        default: ""
    },

    date: {
        type: Date,
        required:true
    },

    time: {
        type: String,
        required: true
    },

    address: {
        type: String,
        trim:true,
        required:true
    },

    status: {
        type: String,

        enum: ["pending", "accepted", "rejected", "completed", "cancelled"],
        default: "pending"
    }
},
{
    timestamps: true
});

const Booking= mongoose.model("Booking", bookingSchema);

module.exports=Booking;