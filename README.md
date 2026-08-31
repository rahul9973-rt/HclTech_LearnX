# LearnX 🧠

LearnX is an intelligent, personalized learning platform and AI mentor ("Buddy"). It moves beyond generic course recommendations by generating dynamic, highly personalized learning roadmaps tailored to a user's specific background, goals, skills, and time constraints. 

## ✨ Key Features

* **"Buddy" The AI Mentor**: A persistent, context-aware AI learning assistant powered by Google's Gemini 2.5 Flash. Buddy remembers past conversations and uses a background memory-extraction pipeline to continuously learn about your preferences, strengths, and goals.
* **Persistent Chat History**: A ChatGPT-style sidebar that stores past conversations, groups them by date, and allows for renaming/deleting chats. Context is maintained across multiple sessions.
* **Dynamic Learning Paths**: By conversing with Buddy, users can request a customized learning roadmap. The AI generates a structured JSON response detailing milestones, required time, resources, and *why* it fits the user's specific learning style.
* **Memory & Transparency**: The platform maintains an explicit "Memory" bank of facts extracted from the user (e.g., "Prefers project-based learning," "Has 10 hours a week").
* **Modern Aesthetic**: A sleek, high-contrast monochrome design (brutalist-inspired) built with pure CSS and React.

---

## 🛠️ Tech Stack

**Frontend:**
* React (Vite)
* React Router DOM (Client-side routing)
* Context API (Global state management)
* Lucide React (Icons)
* Pure CSS (Custom tokens, animations, responsive layout)

**Backend:**
* Node.js & Express.js
* MongoDB & Mongoose (Data persistence)
* Google Generative AI SDK (`@google/generative-ai`)
* CORS & Dotenv

---

## 📂 Project Structure

```text
HCTL_Hack/
├── backend/
│   ├── controllers/
│   │   ├── authController.js         # User registration, login, and onboarding
│   │   ├── chatController.js         # Gemini AI integration, memory extraction, and path generation
│   │   ├── conversationController.js # CRUD for persistent chat threads
│   │   └── learningPathController.js # API to fetch and delete generated learning paths
│   ├── models/
│   │   ├── Conversation.js           # Schema for chat threads
│   │   ├── LearningPath.js           # Schema for structured JSON roadmaps
│   │   ├── Memory.js                 # Schema for extracted AI facts about the user
│   │   └── User.js                   # User profile, skills, and goals
│   ├── routes/
│   │   └── index.js                  # API endpoint mapping
│   ├── .env                          # Environment variables
│   └── server.js                     # Express app initialization & MongoDB connection
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── Navbar.jsx            # Top navigation bar
    │   ├── context/
    │   │   └── AppContext.jsx        # Global state (Auth, UI, Paths, Chat History)
    │   ├── pages/
    │   │   ├── Assistant.jsx         # "Buddy" AI chat interface & sidebar
    │   │   ├── Auth.jsx              # Login / Register screens
    │   │   ├── Dashboard.jsx         # Landing page and progress stats
    │   │   ├── LearningPath.jsx      # Viewer for AI-generated roadmaps
    │   │   ├── Onboarding.jsx        # Multi-step profile setup for new users
    │   │   └── Profile.jsx           # User details and memory transparency view
    │   ├── App.jsx                   # Route definitions and ProtectedRoutes
    │   ├── index.css                 # Global design system & theme tokens
    │   └── main.jsx                  # React DOM entry point
    └── package.json
```

---

## 🚀 How to Run Locally

### Prerequisites
* Node.js (v18+ recommended)
* MongoDB database (Local instance or MongoDB Atlas cluster)
* Google Gemini API Key

### 1. Backend Setup

1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend/` directory and add your credentials:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/learnx?retryWrites=true&w=majority
   GEMINI_API_KEY=your_google_gemini_api_key
   ```
4. Start the backend server:
   ```bash
   node server.js
   # Or use nodemon if installed: npm run dev
   ```
   *You should see "Server is running on port 5000" and "Connected to MongoDB successfully" in the console.*

### 2. Frontend Setup

1. Open a new, separate terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to the URL provided by Vite (usually `http://localhost:5173`).

---

## 🧠 How the AI Works

1. **Context Building**: When you send a message to Buddy, the backend dynamically fetches your User Profile (skills, goals, background) and your AI Memories (facts the AI has learned about you).
2. **Memory Extraction**: Every time you chat, the AI asynchronously scans your message for new facts (e.g., "I only know Python"). It extracts these facts and saves them to your MongoDB `Memory` collection, ensuring Buddy remembers them for all future chats.
3. **Path Generation**: If Buddy detects you are asking for a roadmap (e.g., "Generate a path to become an AI engineer"), it switches contexts and commands Gemini to output a strict, personalized JSON structure. The backend intercepts this JSON, saves it as a `LearningPath` in MongoDB, and pushes it to your frontend UI. 
