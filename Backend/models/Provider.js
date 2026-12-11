const mongoose= require("mongoose");

const providerSchema= new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        unique: true,
        required:true,
        ref: "User"
    },

    experience: {
        type: Number,
        required:true,
        min:0
    },

    description: {
        type: String,
        trim:true,
        required:true
    },

    location: {
        type: String,
        required:true,
        trim: true
    },

    services: [{
        type: mongoose.Schema.Types.ObjectId,
        ref:"Service"
    }],

    price: {
        type: Number,
        required:true,
        min:0
    },

    verified: {
        type: Boolean,
        default:false
    }
},
{
    timestamps:true
});

const Provider=mongoose.model("Provider", providerSchema);

module.exports=Provider;
