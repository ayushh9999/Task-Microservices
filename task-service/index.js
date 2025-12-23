/**
 * TASK SERVICE - Microservice for Task Management
 * 
 * This service handles all task-related operations including:
 * - Creating new tasks
 * - Retrieving task information
 * - Publishing task events to RabbitMQ message broker
 * - Storing task data in MongoDB
 * 
 * Technology Stack:
 * - Express.js: Web framework for handling HTTP requests
 * - Mongoose: ODM library for MongoDB
 * - Body-Parser: Middleware for parsing JSON request bodies
 * - AMQP: Message queuing protocol for RabbitMQ communication
 * 
 * Architecture Pattern:
 * This service implements an event-driven architecture where task creation
 * triggers events that are consumed by the notification service
 */

// Import required dependencies
const express = require('express');           // Web framework for Node.js
const mongoose = require('mongoose');         // MongoDB object modeling tool
const bodyParser = require('body-parser');    // Middleware to parse request bodies
const amqp = require('amqplib');              // RabbitMQ client library for Node.js

// Initialize Express application
const app = express();
const port = 3001;                            // Port number for task service

// Middleware Configuration
// Parse incoming JSON requests and make data available in req.body
app.use(bodyParser.json());

// Database Connection
// Connect to MongoDB database named 'tasks' running on localhost
mongoose.connect('mongodb://localhost:27017/tasks').then(() => {
  console.log('Connected to MongoDB');
}).catch((error) => {
  console.error('Error connecting to MongoDB:', error);
});

// Define Task Schema
// Schema defines the structure of task documents in MongoDB
const taskSchema = new mongoose.Schema({
  title: String,                              // Task title/name
  description: String,                        // Detailed task description
  userId: String,                             // ID of the user who owns this task
  createdAt: { type: Date, default: Date.now }, // Timestamp when task was created
});

// Create Task Model
// Model provides an interface to interact with the 'tasks' collection in MongoDB
const Task = mongoose.model('Task', taskSchema);

// RabbitMQ Connection Variables
// These will store the connection and channel for message publishing
let channel, connection;

/**
 * Connect to RabbitMQ with Retry Logic
 * 
 * This function attempts to connect to RabbitMQ with automatic retries
 * to handle cases where RabbitMQ might not be ready when service starts
 * 
 * @param {number} retries - Maximum number of connection attempts (default: 5)
 * @param {number} delay - Delay between retry attempts in milliseconds (default: 5000)
 */
async function connectToRabbitMQWithRetry(retries = 5, delay = 5000) {
  while (retries) {
    try {
      // Attempt to connect to RabbitMQ
      connection = await amqp.connect('amqp://rabbitmq');
      
      // Create a channel for publishing messages
      channel = await connection.createChannel();
      
      // Ensure the 'task_created' queue exists
      // If it doesn't exist, RabbitMQ will create it
      await channel.assertQueue('task_created');
      
      console.log('Connected to RabbitMQ');
      return;
    } catch (error) {
      // Connection failed, decrement retries and try again
      console.error('Error connecting to RabbitMQ, retrying...', error.message);
      retries--;
      console.log(`Retries left: ${retries}`);
      
      // Wait before next retry attempt
      await new Promise(res => setTimeout(res, delay));
    }
  }
}

// API Endpoints

/**
 * GET /tasks - Retrieve all tasks
 * 
 * Returns a list of all tasks stored in the database
 * Response: 200 OK with array of task objects
 * Error: 500 Internal Server Error if database query fails
 */
app.get('/tasks', async (req, res) => {
  try {
    // Find all tasks in the database
    const tasks = await Task.find();
    res.status(200).send(tasks);
  } catch (error) {
    // Return error if database query fails
    res.status(500).send(error);
  }
});

/**
 * POST /tasks - Create a new task
 * 
 * Creates a new task and publishes a 'task_created' event to RabbitMQ
 * This event will be consumed by the notification service
 * 
 * Request Body: { title: string, description: string, userId: string }
 * Response: 201 Created with the created task object
 * Error: 400 Bad Request if validation fails
 * Error: 500 Internal Server Error if RabbitMQ is not connected
 */
app.post('/tasks', async (req, res) => {
  // Extract task data from request body
  const { title, description, userId } = req.body;
  
  try {
    // Create new task instance
    const task = new Task({ title, description, userId });
    
    // Save task to MongoDB database
    await task.save();

    // Prepare message to publish to RabbitMQ
    const message = {
      id: task._id,                           // Task ID from MongoDB
      userId: task.userId,                    // User ID who created the task
    };
    
    // Check if RabbitMQ channel is available
    if (!channel) {
      return res.status(500).send({ error: 'Message broker not connected' });
    }
    
    // Publish message to 'task_created' queue
    // Convert message object to Buffer for RabbitMQ
    channel.sendToQueue('task_created', Buffer.from(JSON.stringify(message)));

    // Return created task with 201 status code
    res.status(201).send(task);
  } catch (error) {
    // Return error if task creation fails
    res.status(400).send(error);
  }
});

// Start the Server
// Listen for incoming requests and initiate RabbitMQ connection
app.listen(port, () => {
  console.log(`task service is running on http://localhost:${port}`);
  
  // Attempt to connect to RabbitMQ with retry logic
  connectToRabbitMQWithRetry();
});