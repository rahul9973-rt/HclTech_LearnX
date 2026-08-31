import { createContext, useState, useContext, useEffect } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [userId, setUserId] = useState(null);
  const [userProfile, setUserProfile] = useState({
    name: '',
    activeGoal: null,
    skills: [],
    preferences: {},
    goals: '', // kept for backward compat
  });

  // Store an array of all generated paths
  const [learningPaths, setLearningPaths] = useState([]);
  // The currently active/viewed path
  const [learningPath, setLearningPath] = useState(null);

  // Real progress tracking - starts at zero for every new session
  const [stats, setStats] = useState({
    streak: 0,
    timeSpent: 0,
    milestonesCompleted: 0,
    progress: 0,
  });

  const [chatHistory, setChatHistory] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  // Generate a personalized greeting whenever the user logs in
  const greetUser = (name, goal, overrideMsg = null) => {
    if (overrideMsg) {
      setChatHistory([{ role: 'ai', text: overrideMsg }]);
      return;
    }
    const nameStr = name ? `, ${name}` : '';
    const goalStr = goal
      ? ` I can see you're working towards becoming a ${goal} — let's pick up where you left off.`
      : " Tell me about your goals, what you already know, and where you're trying to get to.";
    const greetings = [
      `Hey${nameStr}! I'm Buddy, your personal learning mentor.${goalStr}`,
      `Welcome back${nameStr}! Good to see you.${goalStr}`,
      `Hey${nameStr}, Buddy here.${goalStr}`,
    ];
    const msg = greetings[Math.floor(Math.random() * greetings.length)];
    setChatHistory([{ role: 'ai', text: msg }]);
  };

  // Auto-greet when userId is set
  useEffect(() => {
    if (userId && userProfile.name) {
      greetUser(userProfile.name, userProfile.activeGoal?.title || userProfile.goals);
    } else if (!userId) {
      // Reset on logout
      setChatHistory([]);
    }
  }, [userId]);

  // Load learning paths when user logs in
  useEffect(() => {
    if (userId) {
      fetch(`http://localhost:5000/api/learning-paths/${userId}`)
        .then(res => res.json())
        .then(data => {
          setLearningPaths(data.paths || []);
          if (data.paths && data.paths.length > 0) {
            setLearningPath(data.paths[0]); // auto-select most recent
          }
        })
        .catch(err => console.error(err));
    } else {
      setLearningPaths([]);
      setLearningPath(null);
    }
  }, [userId]);

  // Add a new path to history (optimistic + local)
  const addLearningPath = (path) => {
    // If it already has an _id from the backend, use it, else generate one
    const pathWithMeta = { ...path, id: path._id || Date.now(), createdAt: new Date().toLocaleDateString() };
    setLearningPaths(prev => [pathWithMeta, ...prev]); // newest first
    setLearningPath(pathWithMeta);
  };

  // Delete a path from history by id
  const deleteLearningPath = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/learning-path/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error(err);
    }
    
    setLearningPaths(prev => {
      const updated = prev.filter(p => p.id !== id);
      // If the active path was deleted, switch to next available or null
      if (learningPath && learningPath.id === id) {
        setLearningPath(updated.length > 0 ? updated[0] : null);
      }
      return updated;
    });
  };

  const simulateStudySession = () => {
    setStats(prev => {
      const newProgress = prev.progress + 25;
      if (newProgress >= 100) {
        return {
          ...prev,
          streak: prev.streak + 1,
          timeSpent: +(prev.timeSpent + 1.5).toFixed(1),
          milestonesCompleted: prev.milestonesCompleted + 1,
          progress: 0,
        };
      }
      return {
        ...prev,
        timeSpent: +(prev.timeSpent + 1.5).toFixed(1),
        progress: newProgress,
      };
    });
  };

  const sendMessage = async (text) => {
    const newHistory = [...chatHistory, { role: 'user', text }];
    setChatHistory(newHistory);
    setIsTyping(true);

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Only send userId and message — profile is fetched server-side
        body: JSON.stringify({ userId, message: text, chatHistory: newHistory }),
      });

      const data = await response.json();
      setChatHistory([...newHistory, { role: 'ai', text: data.reply }]);

      if (data.learningPath) {
        addLearningPath(data.learningPath);
        setUserProfile(prev => ({ ...prev, goals: text }));
      }
    } catch (error) {
      console.error("Error communicating with backend:", error);
      setChatHistory([...newHistory, { role: 'ai', text: 'Oops! I am having trouble connecting to the backend server. Make sure it is running on port 5000.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <AppContext.Provider value={{
      userProfile, setUserProfile,
      userId, setUserId,
      learningPath, setLearningPath,
      learningPaths, deleteLearningPath,
      stats, simulateStudySession,
      chatHistory, sendMessage, isTyping, greetUser
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
