# AI Content Moderation & Hallucination Detector Dashboard

A full-stack web application that analyzes AI-generated content, detects toxic language and suspicious claims, computes moderation scores, and stores analysis history in MongoDB.

## Tech Stack

- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB
- Charts: Chart.js

## Project Structure

```
prg1/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── analysisController.js
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── models/
│   │   └── Analysis.js
│   ├── routes/
│   │   └── analysis.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── index.html
│   ├── script.js
│   └── style.css
├── .gitignore
└── README.md
```

## Setup

### 1. Install Backend Dependencies

```bash
cd prg1/backend
npm install
```

### 2. Configure MongoDB

Copy `.env.example` to `.env` and set your MongoDB connection string:

```env
PORT=4000
MONGO_URI=mongodb://localhost:27017/ai-moderation
```

### 3. Start the Server

```bash
npm run dev
```

### 4. Open the Dashboard

Navigate to `http://localhost:4000` in your browser.

## API Endpoints

- `POST /api/analyze` — analyze text and save results
- `GET /api/history` — retrieve analysis history
- `GET /api/stats` — retrieve dashboard metrics
- `DELETE /api/history/:id` — delete an analysis record

## Key Features

- Toxic word detection and censorship
- Hallucination phrase detection
- Safety, trust, and confidence scoring
- Risk-level indicators
- Analysis history logs
- Responsive dashboard with charts and glassmorphism

## Notes

- The backend serves the frontend statically, so you can launch the app with a single server.
- If MongoDB is not available, the app will still start but database persistence will fail until configured.
