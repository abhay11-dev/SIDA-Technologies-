const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const taskRoutes = require('./routes/taskRoutes'); 

const app = express();

// Middleware
app.use(cors()); // Enables cross-origin requests from the frontend
app.use(bodyParser.json()); // Parses incoming JSON request bodies

// Connect MongoDB (Using the connection string from your previous context)
// NOTE: This URL should be protected in a production app using environment variables.
mongoose.connect('mongodb+srv://abhayrajsinghmandloi_db_user:OH8GJE1hII3JYrOR@cluster0.yjqix6m.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0')
.then(() => console.log('MongoDB Connected'))
.catch(err => console.log(err));

// Routes
// All requests to /api/tasks will be handled by the taskRoutes module
app.use('/api/tasks', taskRoutes);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
