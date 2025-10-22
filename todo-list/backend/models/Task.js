const mongoose = require('mongoose');

// Define the schema for a single task item
const TaskSchema = new mongoose.Schema({
    // Title is required and must be a string
    title: {
        type: String,
        required: true,
        trim: true
    },
    // Description is optional
    description: {
        type: String,
        trim: true,
        default: ''
    },
    // Due date is optional
    dueDate: {
        type: Date,
        default: null
    },
    // Completion status (default is pending/false)
    completed: {
        type: Boolean,
        default: false
    },
    // Timestamp for creation
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Create and export the Mongoose model
module.exports = mongoose.model('Task', TaskSchema);
