/**
 * NOTIFICATION SERVICE - Microservice for Handling Notifications
 * 
 * This service is responsible for:
 * - Listening to task creation events from RabbitMQ
 * - Processing notifications when new tasks are created
 * - Consuming messages from the 'task_created' queue
 * 
 * Technology Stack:
 * - AMQP: Message queuing protocol for RabbitMQ communication
 * 
 * Architecture Pattern:
 * This service implements an event-driven consumer pattern.
 * It continuously listens for messages on the 'task_created' queue
 * and processes them as they arrive (asynchronous message processing).
 */

// Import required dependencies
const amqp = require('amqplib');              // RabbitMQ client library for Node.js

/**
 * Start Notification Service
 * 
 * This function initializes the notification service by:
 * 1. Connecting to RabbitMQ message broker
 * 2. Creating a channel for message consumption
 * 3. Setting up a consumer to listen for 'task_created' events
 */
async function start() {
  try {
    // Establish connection to RabbitMQ
    // 'rabbitmq' is the hostname defined in docker-compose.yml
    const connection = await amqp.connect('amqp://rabbitmq');
    
    // Create a channel for receiving messages
    const channel = await connection.createChannel();
    
    // Ensure the 'task_created' queue exists
    // If it doesn't exist, RabbitMQ will create it
    await channel.assertQueue('task_created');
    
    console.log('Notification service connected to RabbitMQ');
    
    /**
     * Consume messages from 'task_created' queue
     * 
     * This sets up a callback function that will be executed
     * whenever a new message arrives in the queue
     * 
     * @param {Buffer} msg - The message received from the queue
     */
    channel.consume('task_created', (msg) => {
      // Parse the JSON message content from Buffer to JavaScript object
      const taskData = JSON.parse(msg.content.toString());
      
      // Log notification message
      // In a production environment, this could send emails, SMS, push notifications, etc.
      console.log(`New task created for user ${taskData.userId} with task ID ${taskData.id}`);
      
      // Acknowledge the message to remove it from the queue
      // This tells RabbitMQ that the message was successfully processed
      channel.ack(msg);
    });
  } catch (error) {
    // Log error if connection or channel creation fails
    console.error('Error connecting to RabbitMQ in notification service:', error.message);
  }
}

// Start the notification service
// This initiates the message consumer
start();