# LearnEnglish - English Learning Web Application

## Overview
An interactive English learning web application designed for beginners to learn conversational English. The app features reading comprehension, dialogue practice, vocabulary flashcards, and grammar lessons with support for multiple native languages.

## Project Architecture

### Frontend (React + TypeScript)
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Routing**: wouter
- **State Management**: TanStack Query for server state
- **Design System**: Material Design-inspired, educational-focused

### Backend (Express + TypeScript)
- **Server**: Express.js
- **Storage**: In-memory storage (MemStorage)
- **Data**: Static JSON-like data files for lessons

### Key Directories
```
client/src/
├── components/       # Reusable UI components
│   ├── ui/          # shadcn/ui components
│   ├── AppSidebar.tsx
│   ├── ThemeToggle.tsx
│   └── LanguageSelector.tsx
├── contexts/        # React contexts (Theme, Language)
├── lib/            # Utilities and translations
├── pages/          # Page components
│   ├── reading.tsx
│   ├── dialogues.tsx
│   ├── vocabulary.tsx
│   ├── grammar.tsx
│   └── progress.tsx

server/
├── data/           # Static content data
│   ├── readings.ts
│   ├── dialogues.ts
│   ├── vocabulary.ts
│   └── grammar.ts
├── routes.ts       # API endpoints
├── storage.ts      # In-memory storage

shared/
└── schema.ts       # TypeScript types and schemas
```

## Features

### 1. Reading Section
- Short beginner-level passages
- Multiple-choice comprehension questions
- Progress tracking

### 2. Dialogue Section
- Conversational dialogues between speakers
- Simulated audio playback with transcript highlighting
- Comprehension questions

### 3. Vocabulary Section
- Words organized by themes (Food, Family, Home, Time, Weather)
- Flashcard practice with flip animation
- Multiple-choice quiz mode
- Translations in 11 languages (including Russian)

### 4. Grammar Section
- Beginner grammar lessons (To Be, Articles, Present Simple, Pronouns, There is/are)
- Rule explanations with examples
- Practice exercises with feedback

### 5. Progress Tracking
- Completed lessons tracking
- Quiz scores history
- Overall progress visualization

## API Endpoints

- `GET /api/readings` - Get all reading passages
- `GET /api/dialogues` - Get all dialogues
- `GET /api/vocabulary` - Get vocabulary themes and words
- `GET /api/grammar` - Get grammar lessons
- `GET /api/progress` - Get user progress
- `GET /api/progress/stats` - Get total counts for progress calculation
- `POST /api/progress/quiz` - Submit quiz score

## Supported Languages
English, Spanish, French, German, Portuguese, Russian, Chinese, Japanese, Korean, Arabic, Hindi

## User Preferences
- Theme: Light/Dark/System with localStorage persistence
- Language: Selected native language with localStorage persistence

## Recent Changes
- Added Russian language support (11th language)
- Fixed text overflow in reading passage cards when sidebar is open
- Initial implementation of all core features
- Multi-language translation support for UI
- Dark mode support
- Progress tracking system

## Running the Application
```bash
npm run dev
```
The app runs on port 5000 with both frontend and backend served together.
