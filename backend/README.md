# LearnX - Backend ⚙️

This is the Node.js/Express backend service for the LearnX platform. It handles user authentication, data persistence with MongoDB, and integration with the Google Generative AI (Gemini) API to generate dynamic learning roadmaps.

## 🛠️ Technologies Used

* **Runtime:** Node.js
* **Framework:** Express.js
* **Database:** MongoDB (using Mongoose ODM)
* **AI Engine:** Google Generative AI (`@google/generative-ai`)
* **Utilities:** CORS (Cross-Origin Resource Sharing), Dotenv (Environment variable management)

## 📂 Directory Structure

```text
backend/
├── controllers/
│   ├── authController.js         # Handles login, registration, and user onboarding flows
│   ├── chatController.js         # Connects to Gemini API, extracts memories, and generates JSON paths
│   ├── conversationController.js # CRUD operations for persistent chat histories
│   └── learningPathController.js # Stores and retrieves AI-generated JSON learning paths
├── models/
│   ├── Chat.js                   # Schema for individual messages
│   ├── Conversation.js           # Schema for grouped chat sessions
│   ├── LearningPath.js           # Schema for structured learning roadmaps
│   ├── Memory.js                 # Schema for AI-extracted user facts (learning styles, time constraints)
│   └── User.js                   # Schema for user profiles and onboarding data
├── routes/
│   └── index.js                  # Centralized routing mapping endpoints to controllers
├── .env                          # Secret keys and configuration (ignored by Git)
└── server.js                     # Main application entry point and database connection
```

## 🚀 Getting Started

1. **Install Dependencies:**
   Make sure you are inside the `backend/` directory.
   ```bash
   npm install
   ```

2. **Environment Variables:**
   You must have a `.env` file in the root of the `backend/` directory with the following variables:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   GEMINI_API_KEY=your_google_gemini_api_key
   ```

3. **Start the Server:**
   ```bash
   node server.js
   ```
   *The server will start on `http://localhost:5000`.*

## 🧠 Core Features

* **Background Memory Extraction:** When users chat with the AI, `chatController.js` asynchronously extracts useful facts (like goals or struggles) and saves them to the `Memory` model.
* **Structured Path Generation:** The backend uses strict prompting to force the Gemini API to return validated JSON, which is then parsed and saved to the `LearningPath` database collection before being sent to the frontend.
* **Persistent History:** Every chat thread is saved to a `Conversation` document, allowing users to pick up where they left off across different sessions.
