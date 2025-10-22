const express = require('express');
const router = express.Router();
const Task = require('../models/Task');

// Helper function for consistent error logging and response
const handleServerError = (res, error, message) => {
    console.error(message, error);
    res.status(500).json({ error: 'Server error' });
};

// --- GET /api/tasks (Fetch all tasks with optional filtering/searching) ---
// Fetches all, filters by ?completed=true/false, and searches across title/description.
router.get('/', async (req, res) => {
    const { completed, search } = req.query;
    let filter = {}; // This object holds all criteria

    // 1. Filter by completion status
    if (completed !== undefined) {
        filter.completed = completed === 'true';
    }

    // 2. Search by title AND description
    if (search) {
        // Create a case-insensitive regular expression for partial matching
        const searchRegex = { $regex: search, $options: 'i' };
        
        // Use the $or operator to search in both fields
        filter['$or'] = [
            { title: searchRegex },
            { description: searchRegex }
        ];
    }

    try {
        // Fetch tasks, sorting by creation date (newest first)
        const tasks = await Task.find(filter).sort({ createdAt: -1 });
        res.json(tasks);
    } catch (error) {
        handleServerError(res, error, 'Error fetching tasks:');
    }
});

// --- POST /api/tasks (Create a new task) ---
router.post('/', async (req, res) => {
    const { title, description, dueDate } = req.body;

    if (!title) {
        return res.status(400).json({ msg: 'Title is required' });
    }

    try {
        const newTask = new Task({ title, description, dueDate });
        const task = await newTask.save();
        res.status(201).json(task); // 201 Created
    } catch (error) {
        handleServerError(res, error, 'Error creating task:');
    }
});

// --- PUT /api/tasks/:id (Update an existing task, used for editing or toggling completion) ---
router.put('/:id', async (req, res) => {
    try {
        const task = await Task.findByIdAndUpdate(
            req.params.id,
            req.body, // Update with the fields provided in the request body
            { new: true, runValidators: true } // Return the updated document and validate the schema
        );

        if (!task) {
            return res.status(404).json({ msg: 'Task not found' });
        }

        res.json(task);
    } catch (error) {
        if (error.name === 'CastError' && error.kind === 'ObjectId') {
             return res.status(400).json({ msg: 'Invalid Task ID format' });
        }
        handleServerError(res, error, 'Error updating task:');
    }
});

// --- DELETE /api/tasks/:id (Delete a task) ---
router.delete('/:id', async (req, res) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);

        if (!task) {
            return res.status(404).json({ msg: 'Task not found' });
        }

        res.json({ msg: 'Task removed successfully' });
    } catch (error) {
        if (error.name === 'CastError' && error.kind === 'ObjectId') {
             return res.status(400).json({ msg: 'Invalid Task ID format' });
        }
        handleServerError(res, error, 'Error deleting task:');
    }
});

module.exports = router;
