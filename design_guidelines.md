# Design Guidelines: English Learning Web App

## Design Approach

**System-Based Approach**: Material Design principles adapted for educational content
**Rationale**: Content-rich learning platform requiring clear information hierarchy, consistent patterns, and focus on readability over visual flair. Users need efficient, distraction-free learning environments.

**Key Design Principles**:
- Clarity over creativity - minimize cognitive load
- Consistent, predictable patterns across all learning modules
- Content-first design with generous whitespace for focus
- Accessibility for diverse language learners

## Typography

**Font Stack**: Google Fonts via CDN
- Primary: Inter (UI elements, navigation, buttons) - weights 400, 500, 600
- Content: Lora (reading passages, dialogues) - weights 400, 700
- Display: Inter (headings, section titles) - weights 600, 700

**Hierarchy**:
- Page Titles: text-4xl font-bold
- Section Headers: text-2xl font-semibold
- Subsections: text-xl font-medium
- Body Content: text-lg leading-relaxed (optimal for language learners)
- Questions/Quiz: text-base font-medium
- Vocabulary Cards: text-2xl (word), text-sm (translation)

## Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-6 or p-8
- Section spacing: space-y-8 or space-y-12
- Card gaps: gap-4 or gap-6
- Container margins: mx-auto with max-w-6xl

**Grid Structure**:
- Vocabulary cards: grid-cols-2 md:grid-cols-3 lg:grid-cols-4
- Reading/Grammar: Single column max-w-3xl for readability
- Dialogue view: Two-column layout (transcript + questions)

## Component Library

**Navigation**:
- Persistent sidebar (desktop) with icons + labels for sections: Reading, Dialogues, Vocabulary, Grammar, Progress
- Mobile: Bottom tab bar with same sections
- Language selector: Dropdown in top-right corner with flag icons

**Reading Section**:
- Text container: Elevated card (shadow-md) with p-8, max-w-3xl
- Question blocks: Numbered list with radio button groups
- Submit button: Full-width, prominent positioning
- Progress indicator: Linear progress bar showing completion

**Dialogue Section**:
- Audio player: Custom controls (play/pause, timeline, speed controls) using Web Audio API
- Transcript: Two-column speech bubbles alternating left/right for speakers
- Character avatars: Circular, 48px diameter next to each dialogue line
- Questions: Below transcript in accordion format

**Vocabulary Section**:
- Theme selector: Horizontal scrollable pill buttons (Food, Family, Daily Activities, etc.)
- Flashcard grid: Cards with aspect-ratio-square, flip animation on click
- Card front: Large image (placeholder via icon library), word below
- Card back: Translation, example sentence
- Quiz mode: Multiple choice with 4 options, immediate feedback (green/red borders)

**Grammar Section**:
- Lesson list: Vertical accordion with lesson titles
- Lesson content: Examples in highlighted boxes (bg-blue-50 border-l-4), exercises inline
- Practice exercises: Similar to reading questions with instant feedback

**Shared Components**:
- Answer feedback: Success (green checkmark icon + message), Error (red X + explanation)
- Progress cards: Dashboard showing completed lessons, quiz scores as percentage circles
- Button primary: Solid, rounded-lg, px-8 py-3
- Button secondary: Outlined, same sizing

## Icons

**Library**: Heroicons (outline for navigation, solid for feedback)
- Reading: BookOpenIcon
- Dialogue: ChatBubbleLeftRightIcon
- Vocabulary: RectangleStackIcon
- Grammar: AcademicCapIcon
- Success: CheckCircleIcon (solid, green)
- Error: XCircleIcon (solid, red)
- Audio controls: PlayIcon, PauseIcon, SpeakerWaveIcon

## Images

**Vocabulary Section**: Each flashcard requires thematic imagery
- Images: Object/concept illustrations (placeholder with <!-- IMAGE: [theme] - [word] -->)
- Placement: Top 60% of card, below shows word + translation
- Style note: Simple, clear illustrations preferred over photographs for universal comprehension

**No hero image required** - this is a functional learning application, not a marketing site

## Animations

**Minimal, purposeful only**:
- Flashcard flip: 3D transform on click (transform-style: preserve-3d)
- Answer feedback: Subtle scale pulse on correct/incorrect
- Page transitions: Simple fade between sections
- NO scroll animations, parallax, or decorative motion

## Accessibility

- High contrast text (WCAG AA minimum)
- Focus states: Visible 2px outline on all interactive elements
- Audio controls: Keyboard navigable with clear focus indicators
- Form inputs: Labels always visible, helper text for context
- Language toggle: Immediately updates all UI text, persistent selection in localStorage