# PhysioCheck: Real-Time Tele-Rehabilitation & Pose Analysis Platform

PhysioCheck is a cutting-edge, web-based physiotherapy platform designed to bridge the gap between doctors and patients during recovery. By leveraging real-time computer vision (MediaPipe), automated sequence comparison (Dynamic Time Warping), WebRTC video communication, Google Fit data synchronization, and Google Gemini AI, PhysioCheck enables clinicians to prescribe, monitor, and guide physical therapy sessions with precision.

---

## 🌟 Key Features

### 1. Real-Time Pose Tracking & Rep Counting
- **Dual-Model Support**: Integrated with MediaPipe Pose for full-body tracking and MediaPipe Hands/Palm tracking for fine-motor hand exercises.
- **Biomechanical Angle Extraction**: Automatically calculates joint angles (e.g., knee, elbow, shoulder flexion/abduction) from 3D coordinates.
- **Intelligent Rep Counter**: Implements a deterministic state machine (Start ➔ Move ➔ End ➔ Return) to count repetitions and provide dynamic feedback (e.g., *"Keep moving..."*, *"Return to start"*).

### 2. Custom Exercise Creator & DTW Tester (Doctor Portal)
- **Visual Programming**: Doctors can record custom workout templates by posing in front of the camera, setting specific keyframes, and naming target joint parameters.
- **Dynamic Time Warping (DTW)**: Features a standalone matching engine that compares a patient's live workout sequence against the doctor's reference sequence, adjusting dynamically for execution speed.
- **Sequence Verification**: Allows doctors to test their generated templates instantly in a live camera testing mode with real-time feedback and similarity scores.

### 3. Tele-Rehabilitation & Live Shared Sessions
- **WebRTC P2P Video/Audio calling**: Real-time communication channels between doctor and patient with signaling powered by Socket.io.
- **Remote Skeleton Overlay**: Doctors can overlay the patient's real-time skeleton and joint angles directly onto their live video feed to monitor form during remote appointments.
- **Integrated Text Chat**: Secure in-session text chat utilizing RTC Data Channels with active typing indicators and system updates.

### 4. Patient Recovery Tracking & Visual Analytics
- **Session Analysis**: Displays key metrics including session length, average accuracy, range of motion (ROM), and compliance over time.
- **Rich Recharts Visualization**: Interactive charts for doctors and patients showing weekly activity patterns, rep consistency, and progress.

### 5. Google Fit Integration & AI Assistance
- **Google Fit Health Syncing**: Connects with the Google Fit API to track historical daily step counts, active calories, and heart rate trends.
- **Gemini-Powered Chatbot**: Clinical chatbot providing posture advice, pre-screening questions, and guidance.
- **Post-Session Reports**: Leverages Google Gemini AI to generate automated post-session performance summaries, clinical suggestions, and motivational tips.

---

## 📂 Project Structure

The project is structured into three main directories: `frontend`, `server`, and a standalone prototype directory `techfiesta project`.

```
physio-check/
├── frontend/                     # React + TypeScript + Vite Client
│   ├── public/                   # Static assets (3D models, icons, etc.)
│   ├── src/
│   │   ├── components/           # Reusable UI elements (Skeleton, ProtectedRoute)
│   │   │   └── exercises/        # Components for individual pre-built exercises
│   │   ├── config/               # Exercise configuration lists
│   │   ├── exercise-engine/      # Core logic for movement analysis
│   │   │   ├── analysis/         # Keyframe transition calculations
│   │   │   ├── math/             # Vector operations and joint angle equations
│   │   │   ├── normalization/    # Normalizing coordinates relative to shoulder width
│   │   │   ├── repCounter/       # Custom sequence matching and state machine
│   │   │   └── types/            # TypeScript interfaces for pose engine
│   │   ├── hooks/                # Custom React hooks (e.g., WebSockets)
│   │   ├── layouts/              # Theme layouts (DoctorLayout, PatientLayout)
│   │   ├── pages/                # Views (Dashboard, SessionPage, CreateExercise, etc.)
│   │   ├── providers/            # React Context Providers (Socket, WebRTC Peer)
│   │   ├── services/             # Core service integrations
│   │   ├── utils/                # General helpers (filters, smoothing functions)
│   │   ├── App.tsx               # Client routes (React Router)
│   │   └── main.tsx              # React entry point
│   ├── package.json
│   └── vite.config.ts
│
├── server/                       # Node.js + Express Backend
│   ├── controllers/              # Request handlers (auth, sessions, AI, Fit)
│   ├── data/                     # MongoDB connection database configuration
│   ├── middleware/               # Authentication and authorization guards
│   ├── models/                   # Mongoose Schemas (User, Appointment, Session, Templates)
│   ├── routes/                   # REST API routes (express.Router)
│   ├── services/                 # Analytics computation and third-party API services
│   ├── index.js                  # Express server entry point & Socket.io server
│   └── package.json
│
├── techfiesta project/           # Standalone Prototype & Reference Implementation
│   ├── index.html                # Prototype camera tester interface
│   ├── main.js                   # Prototype controller
│   ├── dtw.js                    # Prototype Dynamic Time Warping algorithm
│   ├── liveMatcher.js            # Sub-sequence matching buffer and rep cooldowns
│   ├── poseNormalizer.js         # Torso/Shoulder-width center normalization
│   ├── repTemplateGenerator.js   # Video keyframe templates segmentation
│   ├── templateProcessor.js      # Reference video parsing logic
│   └── package.json
│
└── README.md                     # Project documentation (this file)
```

---

## ⚙️ Environment Configuration

Before launching the application, you need to configure environmental variables in both the `server` and `frontend` folders.

### 1. Server Environment Configuration (`server/.env`)
Create a `.env` file in the `server` directory using the following keys:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_signing_secret
GEMINI_API_KEY=your_gemini_api_key

# Google Fit Integration Credentials
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5000/google-fit/callback

# ImageKit Assets Hosting Credentials (optional, for custom uploads)
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint

NODE_ENV=development
```

### 2. Frontend Environment Configuration (`frontend/.env`)
Create a `.env` file in the `frontend` directory:
```env
VITE_API_URL=http://localhost:5000
FRONTEND_BASE_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
```

---

## 🚀 Running the Project

Follow these steps to set up and run the application locally.

### Prerequisites
Make sure you have the following installed on your machine:
- **Node.js** (v18.x or higher recommended)
- **NPM** (Node Package Manager)
- **MongoDB** (running locally or a cluster via Atlas)

---

### Step 1: Run the Backend Server
1. Navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. Start the backend in development mode (runs on port `5000` by default):
   ```bash
   npm run dev
   ```

---

### Step 2: Run the Frontend Client
1. Open a new terminal window and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server (runs on `http://localhost:5173`):
   ```bash
   npm run dev
   ```

---

### Step 3 (Optional): Run the Standalone DTW Prototype
The `techfiesta project` directory contains a standalone prototype of the DTW matching logic.
1. Navigate to the directory:
   ```bash
   cd "techfiesta project"
   ```
2. Start the local server:
   ```bash
   npm run start
   ```
   *This starts a server serving `index.html` where you can upload reference videos, generate JSON templates, and test live matching independently.*

---

## 🛠️ Technology Stack

- **Frontend**: React (v19), TypeScript, Tailwind CSS (v4), Vite, Recharts, Lucide Icons, MediaPipe Pose & Hands.
- **Backend**: Node.js, Express, Socket.io, MongoDB + Mongoose, JWT authentication.
- **Communication Protocols**: WebRTC for video calling, Socket.io for WebRTC signaling and live chat, REST API for persistence.
- **APIs & AI**: Google Gemini AI API, Google Fit API (OAuth 2.0).
