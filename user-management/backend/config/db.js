const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = "mongodb+srv://abhayrajsinghmandloi_db_user:<password>@cluster0.rogjqsa.mongodb.net/userDB?retryWrites=true&w=majority";

    
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;