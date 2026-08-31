# LearnX - Frontend 🎨

This is the frontend client for the LearnX personalized AI learning platform. It is a single-page application (SPA) built with React and Vite, featuring a modern, brutalist-inspired monochrome aesthetic.

## 🛠️ Technologies Used

* **Framework:** React 18
* **Build Tool:** Vite (for fast HMR and optimized builds)
* **Routing:** React Router v6 (`react-router-dom`)
* **Styling:** Vanilla CSS (`index.css` & `App.css`) with custom CSS variables (tokens) for theming.
* **Icons:** `lucide-react`
* **State Management:** React Context API (`AppContext.jsx`)

## 📂 Directory Structure

```text
src/
├── assets/         # Static assets (images, global SVGs)
├── components/     # Reusable UI components (Navbar, Sidebar)
├── context/        # Global state (AppContext handles auth, chat, paths)
├── pages/          # Full-page route components
│   ├── Assistant.jsx    # The AI Chat interface ("Buddy")
│   ├── Auth.jsx         # Login / Registration screens
│   ├── Dashboard.jsx    # User statistics and landing page
│   ├── LearningPath.jsx # Visualizer for AI-generated JSON roadmaps
│   ├── Onboarding.jsx   # Multi-step profile setup for new users
│   └── Profile.jsx      # User details & Memory extraction transparency
├── App.jsx         # Route declarations and layout wrappers
├── main.jsx        # React DOM mounting
└── index.css       # Global design system & animations
```

## 🚀 Getting Started

1. **Install Dependencies:**
   Make sure you are inside the `frontend/` directory.
   ```bash
   npm install
   ```

2. **Start the Development Server:**
   ```bash
   npm run dev
   ```
   The application will typically be available at `http://localhost:5173`.

## 🧠 Design Philosophy

The UI is built with a focus on high contrast, readability, and minimalism. It avoids heavy CSS frameworks like Tailwind or Bootstrap in favor of raw CSS, allowing for complete control over micro-animations (like hover states and smooth transitions).

*Note: The frontend expects the Node.js backend to be running on `http://localhost:5000` to function properly.*
