# ML Pipeline Automation - Frontend

A modern Next.js frontend for no-code machine learning, featuring a beautiful dark-themed UI with glassmorphism effects.

## 🚀 Features

- **Drag & Drop Upload**: Easy CSV file upload with preview
- **Smart Analysis Dashboard**: Data quality scoring, column insights, task recommendations
- **Interactive Training**: Algorithm selection, hyperparameter tuning, real-time progress
- **Results Visualization**: Metrics display, feature importance charts, preprocessing transparency
- **Model Downloads**: Export trained models for external use

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (React)
- **Styling**: Tailwind CSS + Custom glassmorphism
- **Language**: TypeScript

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- Backend server running at `http://localhost:8000`

## 🔧 Installation

```bash
# Clone the repository
git clone https://github.com/Prathamesh-20/ML-pipeline-automation-frontend.git
cd ML-pipeline-automation-frontend

# Install dependencies
npm install
```

## ▶️ Running the App

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

App runs at: `http://localhost:3000`

## 📁 Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── page.tsx        # Landing page
│   │   ├── upload/         # Upload wizard
│   │   ├── analyze/        # Analysis dashboard
│   │   └── train/          # Training interface
│   ├── lib/
│   │   └── api.ts          # API client
│   └── globals.css         # Global styles
├── next.config.js
├── tailwind.config.js
└── package.json
```

## 🖼️ Screenshots

### Landing Page
Premium dark-themed landing with gradient effects

### Analysis Dashboard  
Data quality scoring, column analysis, task recommendations

### Training Results
Metrics display, feature importance, preprocessing steps applied

## 🔗 Related

- [Backend Repository](https://github.com/Prathamesh-20/ML-pipeline-automation-backend)

## 📄 License

MIT License
