
const mongoose = require('mongoose')

const carouselSchema = new mongoose.Schema({
    "sliderTitle":{type:String,required:true}, 
    "sliderCaption": {type:String,required:true}, 
    "sliderImage": String,
    "createdAt":{
        type:Date,
        default:Date.now()
    }

    
});

module.exports = mongoose.model("Slider", carouselSchema);


