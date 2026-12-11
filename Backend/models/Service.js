const mongoose= require("mongoose");

const serviceSchema= new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    description: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        required: true,
        trim:true
    },

    image: {
        type: String,
        default: ""
    },
},
{
    timestamps:true
});

const Service= mongoose.model("Service", serviceSchema);
module.exports= Service;