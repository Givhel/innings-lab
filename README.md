# 🧪 Innings Lab — Cricket Analytics Dashboard

A modern, interactive cricket analytics web application designed to transform casual gameplay into a structured, data-driven experience.

Built to simulate a real-time performance tracking system with persistent player profiles, dynamic statistics, and gamified insights.

---

## 🚀 Overview

Innings Lab is a frontend-driven analytics system where users can:

* Create persistent player profiles
* Log innings data over time
* Analyze performance through real-time computed statistics
* Compete via dynamic leaderboards and gamification

The application focuses on **data modeling, real-time computation, and user engagement through feedback loops**.

---

## 🧠 Key Technical Highlights

### 1. Data Modeling & State Design

* Designed a nested data structure:

  ```
  Player → Innings → Stats
  ```
* Each player maintains a time-series of innings data
* Enables scalable computation and historical tracking

---

### 2. Client-Side Persistence Layer

* Implemented using **localStorage**
* Ensures data survives page reloads without backend dependency
* Handles synchronization between UI state and storage layer

---

### 3. Derived Analytics Engine

All performance metrics are computed dynamically:

* Batting Average = Runs / Outs
* Strike Rate = (Runs / Balls) × 100
* Highest Score, Total Boundaries
* Leaderboard rankings (Run Leader, Strike Rate Leader, etc.)

👉 No redundant storage — all stats are derived from raw data

---

### 4. Real-Time Reactive UI

* Built with React functional components + hooks
* Instant UI updates on state change (no reloads)
* Efficient re-rendering and state propagation

---

### 5. Gamification Layer

* Dynamic awards:

  * 👑 Run Leader
  * ⚡ Velocity King
  * 🧠 Consistency Core
* Player of the Day detection
* Performance tags (Six Machine, Tuk Tuk Player, etc.)

👉 Adds behavioral engagement beyond basic data tracking

---

### 6. Data Visualization

* Integrated Chart.js for time-series performance graphs
* Visual feedback for trend analysis

---

### 7. Micro-Interactions & UX Engineering

* Smooth animations using Framer Motion
* Milestone feedback (confetti on 50+ scores)
* Animated stat transitions (count-up effects)
* Performance insight notifications

---

## 🛠️ Tech Stack

* **React (Vite)** — Component-based UI & state management
* **Tailwind CSS** — Utility-first responsive styling
* **Chart.js** — Data visualization
* **Framer Motion** — Animations & transitions
* **Web Audio API** — Interactive sound feedback
* **localStorage** — Client-side persistence

---

## 📊 Core Architecture

```
User Input → React State → Analytics Engine → UI Update → localStorage Sync
```

---

## 📁 Project Structure

```
src/
├── components/     # UI components (cards, modals, dashboard)
├── utils/          # Stats engine & storage logic
├── hooks/          # Custom hooks for animations & state handling
├── App.jsx         # Main application orchestrator
```

---

## 🎯 Key Learnings

* Designing scalable client-side data models
* Managing derived state efficiently
* Building responsive and interactive UI systems
* Applying gamification to improve user engagement
* Structuring frontend applications with clean separation of concerns

---

## ⚠️ Current Limitations

* Data is stored locally per browser (no multi-user sync)
* No authentication or backend integration

---

## 🚀 Future Improvements

* Backend integration (Firebase / Node.js)
* Multi-user support & shared leaderboards
* Authentication system
* Cloud data persistence
* Mobile app / PWA version

---


## 🏁 Conclusion

This project demonstrates the ability to build a **data-driven interactive application** with real-time analytics, clean architecture, and strong focus on user experience — entirely on the frontend.

---
