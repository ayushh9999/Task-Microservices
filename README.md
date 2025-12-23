# 🚀 Task Microservices

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-18.x-green?style=for-the-badge&logo=node.js)
![Express](https://img.shields.io/badge/Express-5.x-blue?style=for-the-badge&logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-4.x-brightgreen?style=for-the-badge&logo=mongodb)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-3.x-orange?style=for-the-badge&logo=rabbitmq)
![Docker](https://img.shields.io/badge/Docker-Compose-blue?style=for-the-badge&logo=docker)

**A modern, scalable microservices architecture for task management with real-time notifications**

[Features](#-features) • [Architecture](#-architecture) • [Quick Start](#-quick-start) • [API Documentation](#-api-documentation) • [Contributing](#-contributing)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Architecture](#-architecture)
- [Technology Stack](#-technology-stack)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [Service Details](#-service-details)
- [Message Queue Flow](#-message-queue-flow)
- [Environment Variables](#-environment-variables)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Overview

**Task Microservices** is a production-ready, event-driven microservices application built with Node.js. It demonstrates modern software architecture patterns including:

- 🏗️ **Microservices Architecture** - Independent, scalable services
- 📨 **Event-Driven Communication** - Asynchronous message passing with RabbitMQ
- 🗄️ **Database Per Service** - Each service manages its own data
- 🐳 **Containerization** - Docker and Docker Compose for easy deployment
- ⚡ **Async Processing** - Non-blocking operations for better performance

---

## ✨ Features

### 👥 User Management
- ✅ Create new users
- ✅ Retrieve all users
- ✅ RESTful API endpoints
- ✅ MongoDB persistence

### 📝 Task Management
- ✅ Create tasks with user assignment
- ✅ View all tasks
- ✅ Automatic timestamp tracking
- ✅ Event publishing on task creation

### 🔔 Notification System
- ✅ Real-time notification processing
- ✅ Event-driven architecture
- ✅ Asynchronous message consumption
- ✅ Scalable notification handling

---

## 🏛️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Client / API Gateway                        │
└────────────┬────────────────────────────────┬───────────────────┘
             │                                │
             ▼                                ▼
    ┌────────────────┐              ┌────────────────┐
    │  User Service  │              │  Task Service  │
    │   Port: 3000   │              │   Port: 3001   │
    └────────┬───────┘              └────────┬───────┘
             │                                │
             ▼                                ▼
    ┌────────────────┐              ┌────────────────┐
    │    MongoDB     │              │    MongoDB     │
    │  (user db)     │              │  (tasks db)    │
    └────────────────┘              └────────────────┘
                                             │
                                             │ publishes
                                             ▼
                                    ┌─────────────────┐
                                    │    RabbitMQ     │
                                    │  Message Queue  │
                                    └────────┬────────┘
                                             │ consumes
                                             ▼
                                    ┌─────────────────┐
                                    │   Notification  │
                                    │     Service     │
                                    │   Port: 3002    │
                                    └─────────────────┘
```

### 🔄 Message Flow

1. **User Creation** → User Service → MongoDB
2. **Task Creation** → Task Service → MongoDB → RabbitMQ Queue
3. **Notification** → RabbitMQ Queue → Notification Service → Process Event

---

## 🛠️ Technology Stack

### Backend Services
- **Runtime:** Node.js 18.x
- **Framework:** Express.js 5.x
- **Database:** MongoDB 4.x
- **Message Broker:** RabbitMQ 3.x
- **ODM:** Mongoose 9.x
- **Message Queue Client:** amqplib

### DevOps & Tools
- **Containerization:** Docker
- **Orchestration:** Docker Compose
- **Package Manager:** npm

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Docker Desktop** (v20.10+) - [Download](https://www.docker.com/products/docker-desktop)
- **Docker Compose** (v2.0+) - Usually comes with Docker Desktop
- **Git** - [Download](https://git-scm.com/downloads)

**Optional (for local development):**
- **Node.js** (v18+) - [Download](https://nodejs.org/)
- **npm** (v9+)

---

## 🚀 Quick Start

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/ayushh9999/Task-Microservices.git
cd Task-Microservices
```

### 2️⃣ Start All Services

```bash
docker-compose up -d
```

This command will:
- 📥 Pull required Docker images
- 🏗️ Build all microservices
- 🚀 Start MongoDB, RabbitMQ, and all services
- 🔗 Configure networking between services

### 3️⃣ Verify Services are Running

```bash
docker-compose ps
```

You should see all services with status `Up`:

```
NAME                   STATUS        PORTS
mongo                  Up            0.0.0.0:27017->27017/tcp
rabbitmq               Up            0.0.0.0:5672->5672/tcp, 0.0.0.0:15672->15672/tcp
user-service           Up            0.0.0.0:3000->3000/tcp
task-service           Up            0.0.0.0:3001->3001/tcp
notification-service   Up            0.0.0.0:3002->3002/tcp
```

### 4️⃣ Test the Services

**Create a User:**
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com"}'
```

**Create a Task (triggers notification):**
```bash
curl -X POST http://localhost:3001/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Complete Project", "description": "Finish microservices project", "userId": "user123"}'
```

**View Notification Logs:**
```bash
docker logs notification-service
```

---

## 📁 Project Structure

```
Task-Microservices/
├── 📄 docker-compose.yml          # Orchestrates all services
├── 📄 README.md                   # Project documentation
│
├── 📂 user-service/               # User management microservice
│   ├── 📄 index.js               # Main application file
│   ├── 📄 package.json           # Dependencies
│   └── 📄 dockerfile             # Docker configuration
│
├── 📂 task-service/               # Task management microservice
│   ├── 📄 index.js               # Main application file
│   ├── 📄 package.json           # Dependencies
│   └── 📄 dockerfile             # Docker configuration
│
└── 📂 notification-service/       # Notification processing microservice
    ├── 📄 index.js               # Main application file
    ├── 📄 package.json           # Dependencies
    └── 📄 dockerfile             # Docker configuration
```

---

## 📚 API Documentation

### 👥 User Service (Port 3000)

#### Create User
```http
POST /users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com"
}
```

**Response:** `201 Created`
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "John Doe",
  "email": "john@example.com"
}
```

#### Get All Users
```http
GET /users
```

**Response:** `200 OK`
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com"
  }
]
```

#### Health Check
```http
GET /
```

**Response:** `200 OK`
```
Hello, World!
```

---

### 📝 Task Service (Port 3001)

#### Create Task
```http
POST /tasks
Content-Type: application/json

{
  "title": "Complete Documentation",
  "description": "Write comprehensive README",
  "userId": "507f1f77bcf86cd799439011"
}
```

**Response:** `201 Created`
```json
{
  "_id": "507f191e810c19729de860ea",
  "title": "Complete Documentation",
  "description": "Write comprehensive README",
  "userId": "507f1f77bcf86cd799439011",
  "createdAt": "2025-12-23T10:30:00.000Z"
}
```

**Note:** This also publishes a message to RabbitMQ queue `task_created`

#### Get All Tasks
```http
GET /tasks
```

**Response:** `200 OK`
```json
[
  {
    "_id": "507f191e810c19729de860ea",
    "title": "Complete Documentation",
    "description": "Write comprehensive README",
    "userId": "507f1f77bcf86cd799439011",
    "createdAt": "2025-12-23T10:30:00.000Z"
  }
]
```

---

## 🔧 Service Details

### 🟦 User Service

**Purpose:** Manages user data and operations

**Technology:**
- Express.js for REST API
- Mongoose for MongoDB ODM
- Body-parser for JSON parsing

**Database:** `user` (MongoDB)

**Endpoints:**
- `GET /users` - List all users
- `POST /users` - Create new user
- `GET /` - Health check

---

### 🟩 Task Service

**Purpose:** Manages tasks and publishes events

**Technology:**
- Express.js for REST API
- Mongoose for MongoDB ODM
- amqplib for RabbitMQ communication
- Retry logic for RabbitMQ connection

**Database:** `tasks` (MongoDB)

**Message Queue:** Publishes to `task_created` queue

**Endpoints:**
- `GET /tasks` - List all tasks
- `POST /tasks` - Create task and publish event

---

### 🟨 Notification Service

**Purpose:** Consumes task events and processes notifications

**Technology:**
- amqplib for RabbitMQ consumption
- Event-driven architecture

**Message Queue:** Consumes from `task_created` queue

**Functionality:**
- Listens to task creation events
- Logs notifications (can be extended to email/SMS)
- Acknowledges processed messages

---

## 📨 Message Queue Flow

### Event Publishing (Task Service)

```javascript
// When a task is created
{
  "id": "507f191e810c19729de860ea",
  "userId": "507f1f77bcf86cd799439011"
}
```

### Event Consumption (Notification Service)

```javascript
// Notification service receives and processes
console.log(`New task created for user ${userId} with task ID ${id}`);
```

### Queue Configuration

- **Queue Name:** `task_created`
- **Delivery Mode:** Persistent
- **Acknowledgment:** Manual (after processing)

---

## 🌍 Environment Variables

Currently, the application uses default values. For production, configure:

### User Service
```env
PORT=3000
MONGODB_URI=mongodb://mongo:27017/user
```

### Task Service
```env
PORT=3001
MONGODB_URI=mongodb://mongo:27017/tasks
RABBITMQ_URI=amqp://rabbitmq
```

### Notification Service
```env
PORT=3002
RABBITMQ_URI=amqp://rabbitmq
```

---

## 🔍 Monitoring & Management

### RabbitMQ Management UI

Access the RabbitMQ management interface:

```
URL: http://localhost:15672
Username: guest
Password: guest
```

**Features:**
- 📊 Queue statistics
- 📈 Message rates
- 🔍 Queue inspection
- ⚙️ Configuration management

### MongoDB

Access MongoDB directly:

```bash
docker exec -it mongo mongosh
```

```javascript
// List databases
show dbs

// Use user database
use user
db.users.find()

// Use tasks database
use tasks
db.tasks.find()
```

---

## 🐛 Troubleshooting

### Services Not Starting

**Issue:** Docker containers fail to start

**Solution:**
```bash
# Stop all containers
docker-compose down

# Remove volumes (⚠️ deletes data)
docker-compose down -v

# Rebuild and start
docker-compose up --build -d
```

### RabbitMQ Connection Error

**Issue:** Task service can't connect to RabbitMQ

**Solution:** The task service includes retry logic (5 attempts). Check logs:
```bash
docker logs task-service
```

Wait a few seconds for RabbitMQ to fully start.

### MongoDB Connection Error

**Issue:** Services can't connect to MongoDB

**Solution:**
```bash
# Check MongoDB is running
docker ps | grep mongo

# Check MongoDB logs
docker logs mongo

# Restart MongoDB
docker-compose restart mongo
```

### Port Already in Use

**Issue:** Port conflict (e.g., 3000, 3001, 27017)

**Solution:**
```bash
# Find process using port
netstat -ano | findstr :3000

# Kill the process or change port in docker-compose.yml
```

---

## 🎯 Development Tips

### Running Services Locally (Without Docker)

1. **Start MongoDB:**
```bash
# Install MongoDB locally or use Docker
docker run -d -p 27017:27017 mongo:4
```

2. **Start RabbitMQ:**
```bash
docker run -d -p 5672:5672 -p 15672:15672 rabbitmq:3-management
```

3. **Install Dependencies:**
```bash
cd user-service && npm install
cd ../task-service && npm install
cd ../notification-service && npm install
```

4. **Run Services:**
```bash
# Terminal 1
cd user-service && node index.js

# Terminal 2
cd task-service && node index.js

# Terminal 3
cd notification-service && node index.js
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f user-service

# Last 100 lines
docker-compose logs --tail=100 task-service
```

---

## 🚀 Future Enhancements

- [ ] 🔐 Add authentication & authorization (JWT)
- [ ] 📧 Implement email notifications
- [ ] 🔄 Add API Gateway (Kong/NGINX)
- [ ] 📊 Implement distributed tracing (Jaeger)
- [ ] 🏥 Add health check endpoints
- [ ] 📝 Add Swagger/OpenAPI documentation
- [ ] 🧪 Write unit and integration tests
- [ ] 🔍 Add logging service (ELK stack)
- [ ] 📈 Implement metrics (Prometheus + Grafana)
- [ ] ⚖️ Add load balancing
- [ ] 🔒 Secure RabbitMQ with authentication
- [ ] 🌐 Deploy to Kubernetes

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit your changes**
   ```bash
   git commit -m 'Add some amazing feature'
   ```
4. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open a Pull Request**

---

## 📝 License

This project is licensed under the **ISC License**.

---

## 👨‍💻 Author

**Ayush Mondal**

- GitHub: [@ayushh9999](https://github.com/ayushh9999)
- Repository: [Task-Microservices](https://github.com/ayushh9999/Task-Microservices)

---

## ⭐ Show Your Support

If you found this project helpful, please give it a ⭐️!

---

## 📞 Contact & Support

For questions or support:
- 🐛 Open an [Issue](https://github.com/ayushh9999/Task-Microservices/issues)
- 💬 Start a [Discussion](https://github.com/ayushh9999/Task-Microservices/discussions)

---

<div align="center">

**Built with ❤️ using Node.js, Express, MongoDB, and RabbitMQ**

[⬆ Back to Top](#-task-microservices)

</div>
