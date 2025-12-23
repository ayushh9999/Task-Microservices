/**
 * USER SERVICE - Microservice for User Management
 * 
 * This service handles all user-related operations including:
 * - Creating new users
 * - Retrieving user information
 * - Storing user data in MongoDB
 * 
 * Technology Stack:
 * - Express.js: Web framework for handling HTTP requests
 * - Mongoose: ODM (Object Data Modeling) library for MongoDB
 * - Body-Parser: Middleware for parsing JSON request bodies
 */

// Import required dependencies
const express = require('express');           // Web framework for Node.js
const mongoose = require('mongoose');         // MongoDB object modeling tool
const bodyParser = require('body-parser');    // Middleware to parse request bodies

// Initialize Express application
const app = express();
const port = 3000;                            // Port number for user service

// Middleware Configuration
// Parse incoming JSON requests and make data available in req.body
app.use(bodyParser.json());

// Database Connection
// Connect to MongoDB database named 'user' running on localhost
mongoose.connect('mongodb://localhost:27017/user').then(() => {
  console.log('Connected to MongoDB');
}).catch((error) => {
  console.error('Error connecting to MongoDB:', error);
});

// Define User Schema
// Schema defines the structure of user documents in MongoDB
const userSchema = new mongoose.Schema({
  name: String,                               // User's full name
  email: String,                              // User's email address
});

// Create User Model
// Model provides an interface to interact with the 'users' collection in MongoDB
const User = mongoose.model('User', userSchema);

// API Endpoints

/**
 * GET /users - Retrieve all users
 * 
 * Returns a list of all users stored in the database
 * Response: 200 OK with array of user objects
 * Error: 500 Internal Server Error if database query fails
 */
app.get('/users', async (req, res) => {
  try {
    // Find all users in the database
    const users = await User.find();
    res.status(200).send(users);
  } catch (error) {
    // Return error if database query fails
    res.status(500).send(error);
  }
});

/**
 * POST /users - Create a new user
 * 
 * Creates a new user with data from request body
 * Request Body: { name: string, email: string }
 * Response: 201 Created with the created user object
 * Error: 400 Bad Request if validation fails
 */
app.post('/users', async (req, res) => {
  try {
    // Create new user instance from request body
    const user = new User(req.body);
    // Save user to database
    await user.save();
    // Return created user with 201 status code
    res.status(201).send(user);
  } catch (error) {
    // Return error if user creation fails (e.g., validation error)
    res.status(400).send(error);
  }
});

/**
 * GET / - Health check endpoint
 * 
 * Simple endpoint to verify the service is running
 * Response: 200 OK with welcome message
 */
app.get('/', (req, res) => {
  res.send('Hello, World!');
});

// Start the Server
// Listen for incoming requests on the specified port
app.listen(port, () => {
  console.log(`user service is running on http://localhost:${port}`);
}); 