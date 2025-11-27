# LearnEnglish - English Learning Web Application

## Overview
An interactive English learning web application designed for beginners to learn conversational English. The app features reading comprehension, dialogue practice, vocabulary flashcards, and grammar lessons with support for multiple native languages. Students can log in to track their learning progress across sessions.

## Project Architecture

### Frontend (React + TypeScript)
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Routing**: wouter
- **State Management**: TanStack Query for server state
- **Authentication**: Replit Auth (Google, GitHub, Apple, email/password)
- **Design System**: Material Design-inspired, educational-focused

### Backend (Express + TypeScript)
- **Server**: Express.js
- **Database**: PostgreSQL (Neon-backed) via Drizzle ORM
- **Authentication**: Passport.js with OpenID Connect (Replit Auth)
- **Sessions**: Express Session with PostgreSQL store
- **Data**: Static JSON-like data files for lessons

### Key Directories
```
client/src/
├── components/       # Reusable UI components
│   ├── ui/          # shadcn/ui components
│   ├── AppSidebar.tsx
│   ├── ThemeToggle.tsx
│   ├── LanguageSelector.tsx
│   └── UserMenu.tsx    # Login/logout dropdown
├── contexts/        # React contexts (Theme, Language)
├── hooks/           # Custom React hooks
│   └── useAuth.ts   # Authentication hook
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
├── db.ts           # Database connection (Drizzle + Neon)
├── replitAuth.ts   # Replit Auth setup with Passport.js
├── routes.ts       # API endpoints
├── storage.ts      # Database storage layer

shared/
└── schema.ts       # Database schema and TypeScript types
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
- User-specific progress (requires authentication)

### 6. User Authentication
- Login with Google, GitHub, Apple, or email/password via Replit Auth
- Persistent sessions stored in PostgreSQL
- User-specific progress tracking across devices
- Guest mode for browsing content without login

## API Endpoints

### Content (Public)
- `GET /api/readings` - Get all reading passages
- `GET /api/dialogues` - Get all dialogues
- `GET /api/vocabulary` - Get vocabulary themes and words
- `GET /api/grammar` - Get grammar lessons
- `GET /api/progress/stats` - Get total counts for progress calculation

### Authentication
- `GET /api/auth/user` - Get current authenticated user (401 if not logged in)
- `GET /api/login` - Initiate Replit Auth login flow
- `GET /api/logout` - Log out current user
- `GET /api/callback` - OAuth callback handler

### Progress (Authenticated)
- `GET /api/progress` - Get user's progress (requires auth)
- `POST /api/progress/quiz` - Submit quiz score (requires auth)

## Supported Languages
English, Spanish, French, German, Portuguese, Russian, Chinese, Japanese, Korean, Arabic, Hindi

## User Preferences
- Theme: Light/Dark/System with localStorage persistence
- Language: Selected native language with localStorage persistence

## Database Schema
- **users** - User accounts from Replit Auth (id, username, email, etc.)
- **sessions** - User sessions for persistent login
- **user_progress** - Per-user progress tracking (completed lessons, mastered vocabulary)
- **quiz_scores** - Quiz score history per user

## Recent Changes
- Added user authentication with Replit Auth (Google, GitHub, Apple, email)
- Migrated from in-memory storage to PostgreSQL for data persistence
- Progress tracking is now user-specific and persists across sessions
- Added UserMenu component for login/logout in header
- Added Russian language support (11th language)
- Fixed text overflow in reading passage cards when sidebar is open
- Multi-language translation support for UI (11 languages)
- Dark mode support

## Running the Application
```bash
npm run dev
```
The app runs on port 5000 with both frontend and backend served together.
