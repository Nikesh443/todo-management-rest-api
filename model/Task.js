const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    title:{
        type:String,
        required:true,
        trim:true,
        maxlength:[100, 'Title should not be more than 100 characters']
    },
    description:{
        type:String
    },
    isCompleted:{
        type:Boolean,
        default:false
    },
    dueDate:{
        type:Date
    },
},
    {
        timestamps:true
    },
)

module.exports = mongoose.model('Task', taskSchema);



