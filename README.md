# Personal Gemini Journal & Cognitive Reflection Studio

> An encrypted, location-aware AI journal and cognitive analytics platform powered by Google Gemini.

---

## 🌟 What This Application Does

**Personal Gemini Journal** is an intelligent personal reflection assistant, mindfulness companion, and cognitive tracking system. It combines conversational AI with geographical memory mapping, calendar task automation, deep analytics, and export capabilities to help individuals develop clarity, track habits, and reflect on their daily experiences.

---

## 🚀 Key Features & Capabilities

### 1. 🧠 Intelligent AI Reflection Engine
* **Conversational Journaling**: Engage in deep, multi-turn reflective dialogues guided by Google Gemini's cognitive models.
* **Custom Reflection Titles**: Rename and customize reflection titles at any time directly in the journal header or sidebar with inline editing (`Enter` to save, `Esc` to cancel).
* **Speech-to-Text Dictation**: Record voice reflections in real-time with Web Speech API audio processing.
* **Mood & Mindset Tagging**: Categorize sessions across emotional frameworks (*Reflective*, *Grateful*, *Breakthrough*, *Mindful*).
* **Visual Mermaid Diagrams**: Render flowcharts and thought structures directly within journal responses.

### 2. 📅 Google Calendar Tasks & Reminders
* **Direct Calendar Integration**: Connect seamlessly via Google Cloud OAuth with Calendar scopes (`https://www.googleapis.com/auth/calendar.events` and `https://www.googleapis.com/auth/calendar.readonly`).
* **One-Click Event Scheduling**: Convert reflection action items, meditation sessions, or journaling tasks into Google Calendar events.
* **Scheduling Presets**: Instant scheduling presets including *Tomorrow Morning (9 AM)*, *Tomorrow Afternoon (2 PM)*, *Tonight (7 PM)*, and *Sunday Review (10 AM)*.
* **Custom Notifications**: Configure popup and email reminder intervals for upcoming journal appointments.
* **Live Agenda Feed**: View and inspect scheduled tasks without leaving your workspace.

### 3. 🗺️ Geographic Sanctuary Atlas & Memory Map
* **Location-Aware Reflections**: Attach GPS coordinates or custom sanctuary locations (e.g., home study, coffee house, nature trails) to your journals.
* **Interactive Map Visualization**: Powered by Google Maps Platform with custom dark theme styling, satellite view, and marker clustering.
* **Sanctuary Radius Filtering**: Filter reflections by proximity to specific geographical locations.

### 4. 📊 Cognitive Analytics Dashboard
* **Clarity & Mental Trends**: Visual analytics using Recharts to track mental clarity scores, cognitive progression, and sentiment distribution over time.
* **Streak & Consistency Tracker**: Monitor reflection streaks, monthly entry counts, and engagement milestones.
* **Breakthrough Insights**: Identify emerging themes, emotional trajectories, and recurring reflection patterns.

### 5. 📄 Privacy & PDF Journal Export
* **Publish-Ready Reports**: Export single sessions or entire reflection histories into formatted PDF documents with custom typography and date headers.
* **Local & Cloud Persistence**: Encrypted session state with optional Firebase Firestore sync and fast local cache fallback.

### 6. 🛡️ Role-Based Access Control (RBAC) & Admin Console
* **Multi-Role Support**: Switch between **Member**, **Coach / Mentor**, and **Administrator** profiles.
* **System Administration**: Fine-tune Gemini model temperature, safety parameters, custom system prompts, and inspect audit logs.

### 7. 🔔 Notification & Habit Management Center
* **Scheduled Reminders**: Configure morning intention and evening debrief notifications.
* **Multi-Channel Delivery**: Browser notifications, Google Calendar alerts, and in-app reminder feeds.

---

## ⌨️ Global Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| **`⌘ + N`** / **`Ctrl + N`** | Create a new reflection session |
| **`⌘ + B`** / **`Ctrl + B`** | Toggle the reflection history sidebar |
| **`⌘ + 1`** / **`Ctrl + 1`** | Navigate to **Journal** view |
| **`⌘ + 2`** / **`Ctrl + 2`** | Navigate to **Analytics** view |
| **`⌘ + 3`** / **`Ctrl + 3`** | Navigate to **Sanctuary Atlas** map |
| **`⌘ + 4`** / **`Ctrl + 4`** | Navigate to **Admin Console** |
| **`⌘ + 5`** / **`Ctrl + 5`** | Navigate to **Notifications** |
| **`Escape`** | Close open modals and cancel editing |

---

## 🛠️ Technology Stack

* **Frontend**: React 19, TypeScript, Tailwind CSS, Motion animations
* **Backend**: Node.js, Express, tsx, esbuild
* **AI & Machine Learning**: Google GenAI SDK (`@google/genai`) powered by Gemini
* **Cloud & Auth**: Firebase Auth, Google Identity Services (GIS), Google Calendar API v3
* **Mapping**: Google Maps Platform (`@vis.gl/react-google-maps`)
* **Visualization & Export**: Recharts, Mermaid.js, jsPDF, html2canvas, Lucide React

---

## 🏃 Run & Build Commands

```bash
# Start development server on port 3000
npm run dev

# Run TypeScript compilation check
npm run lint

# Build production assets and server bundle
npm run build

# Start production server
npm start
```
