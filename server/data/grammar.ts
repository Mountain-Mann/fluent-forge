import { GrammarLesson } from "@shared/schema";

export const grammar: GrammarLesson[] = [
  {
    id: "grammar-1",
    title: "Present Simple: To Be",
    description: "Learn how to use am, is, and are",
    content: [
      {
        type: "rule",
        content: "The verb 'to be' has three forms in the present:\n• I am (I'm)\n• You/We/They are (You're/We're/They're)\n• He/She/It is (He's/She's/It's)",
      },
      {
        type: "example",
        content: "Positive sentences:\n• I am a student.\n• She is from Japan.\n• They are happy.\n\nNegative sentences:\n• I am not tired.\n• He is not (isn't) at home.\n• We are not (aren't) ready.",
      },
      {
        type: "rule",
        content: "For questions, put the verb before the subject:\n• Am I late?\n• Is she your sister?\n• Are they coming?",
      },
    ],
    exercises: [
      {
        id: "g1-ex1",
        question: "She ___ a doctor.",
        options: ["am", "is", "are", "be"],
        correctAnswer: 1,
        explanation: "Use 'is' with he, she, and it.",
      },
      {
        id: "g1-ex2",
        question: "I ___ very happy today.",
        options: ["is", "are", "am", "be"],
        correctAnswer: 2,
        explanation: "Use 'am' with I.",
      },
      {
        id: "g1-ex3",
        question: "They ___ my friends.",
        options: ["am", "is", "are", "be"],
        correctAnswer: 2,
        explanation: "Use 'are' with they, we, and you.",
      },
      {
        id: "g1-ex4",
        question: "___ you from Spain?",
        options: ["Am", "Is", "Are", "Be"],
        correctAnswer: 2,
        explanation: "Use 'Are' for questions with 'you'.",
      },
    ],
  },
  {
    id: "grammar-2",
    title: "Articles: A, An, The",
    description: "Learn when to use a, an, and the",
    content: [
      {
        type: "rule",
        content: "Use 'a' before words that start with a consonant sound:\n• a book\n• a car\n• a university (sounds like 'yoo')\n\nUse 'an' before words that start with a vowel sound:\n• an apple\n• an hour (silent 'h')\n• an umbrella",
      },
      {
        type: "example",
        content: "A/An (indefinite article) - for general or new things:\n• I need a pen.\n• She is an artist.\n• This is a good idea.",
      },
      {
        type: "rule",
        content: "Use 'the' (definite article) when:\n• Talking about something specific: The book on the table is mine.\n• There is only one: The sun, the moon, the President.\n• Both speaker and listener know what you mean: Can you close the door?",
      },
    ],
    exercises: [
      {
        id: "g2-ex1",
        question: "She is ___ engineer.",
        options: ["a", "an", "the", "no article"],
        correctAnswer: 1,
        explanation: "'Engineer' starts with a vowel sound, so we use 'an'.",
      },
      {
        id: "g2-ex2",
        question: "I saw ___ movie last night.",
        options: ["a", "an", "the", "no article"],
        correctAnswer: 0,
        explanation: "Use 'a' for general mention of something (not specific).",
      },
      {
        id: "g2-ex3",
        question: "___ sun is very bright today.",
        options: ["A", "An", "The", "No article"],
        correctAnswer: 2,
        explanation: "Use 'The' when there is only one of something.",
      },
      {
        id: "g2-ex4",
        question: "He bought ___ umbrella.",
        options: ["a", "an", "the", "no article"],
        correctAnswer: 1,
        explanation: "'Umbrella' starts with a vowel sound, so we use 'an'.",
      },
    ],
  },
  {
    id: "grammar-3",
    title: "Present Simple Tense",
    description: "Learn to talk about habits and facts",
    content: [
      {
        type: "rule",
        content: "Use the present simple for:\n• Habits and routines: I wake up at 7 AM.\n• Facts and general truths: Water boils at 100°C.\n• Permanent situations: She lives in Paris.",
      },
      {
        type: "rule",
        content: "For he, she, it - add 's' or 'es' to the verb:\n• work → works\n• play → plays\n• watch → watches\n• go → goes\n• study → studies",
      },
      {
        type: "example",
        content: "Examples:\n• I play tennis on weekends.\n• She plays piano every day.\n• We don't eat meat.\n• He doesn't like coffee.\n• Do you speak English?\n• Does she work here?",
      },
    ],
    exercises: [
      {
        id: "g3-ex1",
        question: "She ___ to school every day.",
        options: ["go", "goes", "going", "gone"],
        correctAnswer: 1,
        explanation: "Add 'es' to 'go' for he/she/it: goes.",
      },
      {
        id: "g3-ex2",
        question: "I ___ coffee in the morning.",
        options: ["drinks", "drink", "drinking", "drank"],
        correctAnswer: 1,
        explanation: "Use the base form of the verb with I/you/we/they.",
      },
      {
        id: "g3-ex3",
        question: "He ___ television every night.",
        options: ["watch", "watches", "watching", "watched"],
        correctAnswer: 1,
        explanation: "Add 'es' to verbs ending in 'ch' for he/she/it.",
      },
      {
        id: "g3-ex4",
        question: "___ they live in London?",
        options: ["Does", "Do", "Is", "Are"],
        correctAnswer: 1,
        explanation: "Use 'Do' for questions with they/we/you/I.",
      },
    ],
  },
  {
    id: "grammar-4",
    title: "Pronouns",
    description: "Learn subject and object pronouns",
    content: [
      {
        type: "rule",
        content: "Subject pronouns (before the verb):\n• I, you, he, she, it, we, they\n\nObject pronouns (after the verb):\n• me, you, him, her, it, us, them",
      },
      {
        type: "example",
        content: "Subject pronouns:\n• I like music.\n• She is my friend.\n• They are coming.\n\nObject pronouns:\n• Give the book to me.\n• I saw her yesterday.\n• Please help them.",
      },
      {
        type: "rule",
        content: "Possessive adjectives (before nouns):\n• my, your, his, her, its, our, their\n\nExamples:\n• This is my book.\n• Is this your pen?\n• Their house is big.",
      },
    ],
    exercises: [
      {
        id: "g4-ex1",
        question: "Please give ___ the menu.",
        options: ["I", "me", "my", "mine"],
        correctAnswer: 1,
        explanation: "Use object pronoun 'me' after the verb.",
      },
      {
        id: "g4-ex2",
        question: "___ is a teacher.",
        options: ["Him", "His", "He", "Her"],
        correctAnswer: 2,
        explanation: "Use subject pronoun 'He' before the verb.",
      },
      {
        id: "g4-ex3",
        question: "This is ___ house.",
        options: ["they", "them", "their", "theirs"],
        correctAnswer: 2,
        explanation: "Use possessive adjective 'their' before a noun.",
      },
      {
        id: "g4-ex4",
        question: "I saw ___ at the park.",
        options: ["she", "her", "hers", "herself"],
        correctAnswer: 1,
        explanation: "Use object pronoun 'her' after the verb.",
      },
    ],
  },
  {
    id: "grammar-5",
    title: "There is / There are",
    description: "Learn to describe what exists",
    content: [
      {
        type: "rule",
        content: "Use 'there is' with singular nouns:\n• There is a book on the table.\n• There is one apple in the basket.\n\nUse 'there are' with plural nouns:\n• There are two cats in the garden.\n• There are many people here.",
      },
      {
        type: "example",
        content: "Questions:\n• Is there a bank near here?\n• Are there any restaurants?\n\nNegative:\n• There isn't any milk.\n• There aren't any chairs.",
      },
      {
        type: "rule",
        content: "Short forms:\n• There is = There's\n• There is not = There isn't\n• There are not = There aren't\n\nNote: We use 'any' in questions and negative sentences.",
      },
    ],
    exercises: [
      {
        id: "g5-ex1",
        question: "There ___ a supermarket on this street.",
        options: ["is", "are", "be", "have"],
        correctAnswer: 0,
        explanation: "Use 'is' with singular noun 'supermarket'.",
      },
      {
        id: "g5-ex2",
        question: "There ___ many students in the classroom.",
        options: ["is", "are", "be", "has"],
        correctAnswer: 1,
        explanation: "Use 'are' with plural noun 'students'.",
      },
      {
        id: "g5-ex3",
        question: "___ there any coffee left?",
        options: ["Is", "Are", "Do", "Does"],
        correctAnswer: 0,
        explanation: "Use 'Is there' for questions with uncountable nouns.",
      },
      {
        id: "g5-ex4",
        question: "There ___ any eggs in the fridge.",
        options: ["isn't", "aren't", "don't", "doesn't"],
        correctAnswer: 1,
        explanation: "Use 'aren't' for negative sentences with plural nouns.",
      },
    ],
  },
];
