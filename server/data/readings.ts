import { ReadingPassage } from "@shared/schema";

export const readings: ReadingPassage[] = [
  {
    id: "reading-1",
    title: "My Family",
    level: "beginner",
    content: `My name is Maria. I am from Spain. I have a small family. My father's name is Carlos. He is a teacher. My mother's name is Ana. She is a nurse. I have one brother. His name is Pablo. He is 15 years old. I am 12 years old.

We live in a house in Madrid. Our house has three bedrooms. I have my own room. It is small but I like it. My room has a bed, a desk, and a bookshelf.

On weekends, we eat breakfast together. My mother makes eggs and toast. After breakfast, we go to the park. We play football and have fun.

I love my family very much.`,
    questions: [
      {
        id: "r1-q1",
        question: "Where is Maria from?",
        options: ["France", "Spain", "Italy", "Germany"],
        correctAnswer: 1,
      },
      {
        id: "r1-q2",
        question: "What is Maria's father's job?",
        options: ["Doctor", "Nurse", "Teacher", "Engineer"],
        correctAnswer: 2,
      },
      {
        id: "r1-q3",
        question: "How old is Pablo?",
        options: ["12 years old", "13 years old", "14 years old", "15 years old"],
        correctAnswer: 3,
      },
      {
        id: "r1-q4",
        question: "What does the family do on weekends?",
        options: ["Go shopping", "Go to the park", "Watch TV", "Visit grandparents"],
        correctAnswer: 1,
      },
    ],
  },
  {
    id: "reading-2",
    title: "A Day at School",
    level: "beginner",
    content: `Tom wakes up at 7 o'clock every day. He eats breakfast with his family. Then he takes the bus to school. His school starts at 8:30.

Tom's favorite subject is math. He thinks math is interesting. He also likes art class because he can draw pictures. Tom does not like history. He thinks it is boring.

At lunchtime, Tom eats in the cafeteria with his friends. They talk about sports and video games. Tom's best friend is Mike. They play together after school.

School finishes at 3 o'clock. Tom takes the bus home. He does his homework before dinner. After dinner, he watches TV for one hour. Then he goes to bed at 9 o'clock.`,
    questions: [
      {
        id: "r2-q1",
        question: "What time does Tom wake up?",
        options: ["6 o'clock", "7 o'clock", "8 o'clock", "9 o'clock"],
        correctAnswer: 1,
      },
      {
        id: "r2-q2",
        question: "What is Tom's favorite subject?",
        options: ["History", "Art", "Math", "English"],
        correctAnswer: 2,
      },
      {
        id: "r2-q3",
        question: "Who is Tom's best friend?",
        options: ["John", "Mike", "David", "Peter"],
        correctAnswer: 1,
      },
      {
        id: "r2-q4",
        question: "What time does school finish?",
        options: ["2 o'clock", "3 o'clock", "4 o'clock", "5 o'clock"],
        correctAnswer: 1,
      },
    ],
  },
  {
    id: "reading-3",
    title: "Shopping at the Supermarket",
    level: "elementary",
    content: `Lisa goes to the supermarket every Saturday. She makes a shopping list before she goes. Today, she needs to buy many things.

First, Lisa goes to the fruit section. She buys apples, bananas, and oranges. The apples cost $2. The bananas cost $1.50. The oranges cost $3.

Next, she goes to the dairy section. She gets milk and cheese. She also buys eggs. Lisa always checks the date on the milk.

Then, Lisa goes to the bread section. She buys a loaf of bread and some rolls. The bread is fresh and smells good.

Finally, Lisa pays at the checkout. The total is $25. She pays with her credit card. The cashier gives her a receipt. Lisa puts everything in bags and goes home.`,
    questions: [
      {
        id: "r3-q1",
        question: "When does Lisa go to the supermarket?",
        options: ["Every Friday", "Every Saturday", "Every Sunday", "Every Monday"],
        correctAnswer: 1,
      },
      {
        id: "r3-q2",
        question: "How much do the bananas cost?",
        options: ["$1", "$1.50", "$2", "$2.50"],
        correctAnswer: 1,
      },
      {
        id: "r3-q3",
        question: "What does Lisa check on the milk?",
        options: ["The price", "The date", "The brand", "The size"],
        correctAnswer: 1,
      },
      {
        id: "r3-q4",
        question: "How does Lisa pay?",
        options: ["With cash", "With a check", "With a credit card", "With her phone"],
        correctAnswer: 2,
      },
    ],
  },
  {
    id: "reading-4",
    title: "The Weather Today",
    level: "beginner",
    content: `Today is Monday. The weather is different in different places.

In New York, it is sunny and warm. The temperature is 25 degrees Celsius. People are wearing t-shirts and shorts. Children are playing in the park. It is a beautiful day.

In London, it is cloudy and rainy. The temperature is 15 degrees Celsius. People are wearing jackets and carrying umbrellas. They walk quickly because they don't want to get wet.

In Moscow, it is cold and snowy. The temperature is -5 degrees Celsius. People are wearing thick coats, hats, and gloves. The streets are covered in white snow.

What is the weather like where you live?`,
    questions: [
      {
        id: "r4-q1",
        question: "What day is it?",
        options: ["Sunday", "Monday", "Tuesday", "Wednesday"],
        correctAnswer: 1,
      },
      {
        id: "r4-q2",
        question: "What is the weather like in New York?",
        options: ["Cold and snowy", "Cloudy and rainy", "Sunny and warm", "Windy and cold"],
        correctAnswer: 2,
      },
      {
        id: "r4-q3",
        question: "What are people in London carrying?",
        options: ["Sunglasses", "Umbrellas", "Hats", "Bags"],
        correctAnswer: 1,
      },
      {
        id: "r4-q4",
        question: "What is the temperature in Moscow?",
        options: ["5 degrees", "0 degrees", "-5 degrees", "-10 degrees"],
        correctAnswer: 2,
      },
    ],
  },
  {
    id: "reading-5",
    title: "At the Restaurant",
    level: "elementary",
    content: `Sarah and her friend Emma go to a restaurant for lunch. The restaurant is called "The Garden Café." It is a nice place with beautiful flowers.

A waiter comes to their table. He gives them the menu. Sarah looks at the menu carefully. There are many choices.

Sarah orders a chicken sandwich and a glass of orange juice. Emma orders a vegetable salad and a cup of tea. They wait for their food.

After fifteen minutes, the waiter brings their food. The chicken sandwich looks delicious. The salad is fresh and colorful. They enjoy their meal and talk about their plans for the weekend.

When they finish, Sarah asks for the bill. The total is $18. They leave a tip for the waiter. Then they say goodbye and leave the restaurant.`,
    questions: [
      {
        id: "r5-q1",
        question: "What is the name of the restaurant?",
        options: ["The Flower Shop", "The Garden Café", "The Green House", "The Food Place"],
        correctAnswer: 1,
      },
      {
        id: "r5-q2",
        question: "What does Sarah order to drink?",
        options: ["Tea", "Coffee", "Orange juice", "Water"],
        correctAnswer: 2,
      },
      {
        id: "r5-q3",
        question: "How long do they wait for their food?",
        options: ["Five minutes", "Ten minutes", "Fifteen minutes", "Twenty minutes"],
        correctAnswer: 2,
      },
      {
        id: "r5-q4",
        question: "What do they leave for the waiter?",
        options: ["A gift", "A note", "A tip", "A card"],
        correctAnswer: 2,
      },
    ],
  },
];
