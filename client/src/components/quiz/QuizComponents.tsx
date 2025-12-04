import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { 
  CheckCircle, 
  XCircle, 
  Lightbulb, 
  GripVertical,
  ArrowRight,
  ChevronUp,
  ChevronDown
} from "lucide-react";
import {
  MultipleChoiceQuestion,
  OrderingQuestion,
  MatchingQuestion,
  FillTableQuestion,
  TrueFalseQuestion,
  ReadingQuestion,
} from "@shared/schema";
import { useLanguage } from "@/contexts/LanguageContext";

interface QuizProps {
  question: ReadingQuestion;
  submitted: boolean;
  onAnswerChange: (questionId: string, isCorrect: boolean) => void;
}

export function MultipleChoiceQuiz({ question, submitted, onAnswerChange }: QuizProps) {
  const q = question as MultipleChoiceQuestion;
  const [selected, setSelected] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if (selected !== null) {
      onAnswerChange(q.id, selected === q.correctAnswer);
    }
  }, [selected, q.id, q.correctAnswer, onAnswerChange]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="font-medium text-base">{q.question}</p>
        {q.hint && !submitted && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHint(!showHint)}
            className="text-muted-foreground"
            data-testid={`button-hint-${q.id}`}
          >
            <Lightbulb className="h-4 w-4 mr-1" />
            Hint
          </Button>
        )}
      </div>
      
      {showHint && q.hint && !submitted && (
        <div className="bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-200 p-3 rounded-lg text-sm">
          {q.hint}
        </div>
      )}

      <RadioGroup
        value={selected?.toString() ?? ""}
        onValueChange={(value) => setSelected(parseInt(value))}
        disabled={submitted}
        className="space-y-2"
      >
        {q.options.map((option, idx) => {
          const isCorrect = submitted && idx === q.correctAnswer;
          const isWrong = submitted && selected === idx && idx !== q.correctAnswer;
          
          return (
            <div
              key={idx}
              className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                isCorrect ? "bg-green-50 dark:bg-green-950 border-green-500" :
                isWrong ? "bg-red-50 dark:bg-red-950 border-red-500" :
                selected === idx && !submitted ? "bg-accent border-accent" :
                "hover:bg-accent/50"
              }`}
            >
              <RadioGroupItem 
                value={idx.toString()} 
                id={`${q.id}-${idx}`}
                data-testid={`radio-${q.id}-${idx}`}
              />
              <Label htmlFor={`${q.id}-${idx}`} className="flex-1 cursor-pointer">
                {option}
              </Label>
              {isCorrect && <CheckCircle className="h-5 w-5 text-green-600" />}
              {isWrong && <XCircle className="h-5 w-5 text-red-600" />}
            </div>
          );
        })}
      </RadioGroup>
    </div>
  );
}

export function OrderingQuiz({ question, submitted, onAnswerChange }: QuizProps) {
  const q = question as OrderingQuestion;
  const [items, setItems] = useState(() => 
    [...q.items].sort(() => Math.random() - 0.5)
  );
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const currentOrder = items.map(item => item.id);
    const isCorrect = JSON.stringify(currentOrder) === JSON.stringify(q.correctOrder);
    onAnswerChange(q.id, isCorrect);
  }, [items, q.id, q.correctOrder, onAnswerChange]);

  const moveItem = (index: number, direction: "up" | "down") => {
    if (submitted) return;
    const newItems = [...items];
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= items.length) return;
    [newItems[index], newItems[newIndex]] = [newItems[newIndex], newItems[index]];
    setItems(newItems);
  };

  const getItemStatus = (item: { id: string }, index: number) => {
    if (!submitted) return "pending";
    const correctIndex = q.correctOrder.indexOf(item.id);
    return correctIndex === index ? "correct" : "wrong";
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="font-medium text-base">{q.question}</p>
        {q.hint && !submitted && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHint(!showHint)}
            className="text-muted-foreground"
            data-testid={`button-hint-${q.id}`}
          >
            <Lightbulb className="h-4 w-4 mr-1" />
            Hint
          </Button>
        )}
      </div>
      
      {showHint && q.hint && !submitted && (
        <div className="bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-200 p-3 rounded-lg text-sm">
          {q.hint}
        </div>
      )}

      <div className="space-y-2">
        {items.map((item, index) => {
          const status = getItemStatus(item, index);
          return (
            <div
              key={item.id}
              className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                status === "correct" ? "bg-green-50 dark:bg-green-950 border-green-500" :
                status === "wrong" ? "bg-red-50 dark:bg-red-950 border-red-500" :
                "bg-card"
              }`}
              data-testid={`ordering-item-${q.id}-${item.id}`}
            >
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-sm font-medium">
                  {index + 1}
                </span>
              </div>
              <span className="flex-1">{item.text}</span>
              {!submitted && (
                <div className="flex flex-col gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={() => moveItem(index, "up")}
                    disabled={index === 0}
                    data-testid={`button-up-${q.id}-${item.id}`}
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={() => moveItem(index, "down")}
                    disabled={index === items.length - 1}
                    data-testid={`button-down-${q.id}-${item.id}`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </div>
              )}
              {status === "correct" && <CheckCircle className="h-5 w-5 text-green-600" />}
              {status === "wrong" && <XCircle className="h-5 w-5 text-red-600" />}
            </div>
          );
        })}
      </div>

      {submitted && (
        <div className="text-sm text-muted-foreground">
          <span className="font-medium">Correct order: </span>
          {q.correctOrder.map((id, idx) => {
            const item = q.items.find(i => i.id === id);
            return item ? (idx > 0 ? " → " : "") + item.text : "";
          })}
        </div>
      )}
    </div>
  );
}

export function MatchingQuiz({ question, submitted, onAnswerChange }: QuizProps) {
  const q = question as MatchingQuestion;
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  
  const shuffledRight = useState(() => 
    [...q.pairs].map(p => ({ id: p.id, text: p.right })).sort(() => Math.random() - 0.5)
  )[0];

  useEffect(() => {
    const allMatched = q.pairs.every(pair => matches[pair.id] === pair.right);
    onAnswerChange(q.id, allMatched && Object.keys(matches).length === q.pairs.length);
  }, [matches, q.id, q.pairs, onAnswerChange]);

  const handleLeftClick = (pairId: string) => {
    if (submitted) return;
    setSelectedLeft(selectedLeft === pairId ? null : pairId);
  };

  const handleRightClick = (rightText: string) => {
    if (submitted || !selectedLeft) return;
    setMatches(prev => ({ ...prev, [selectedLeft]: rightText }));
    setSelectedLeft(null);
  };

  const getMatchStatus = (pairId: string) => {
    if (!submitted) return "pending";
    const pair = q.pairs.find(p => p.id === pairId);
    return matches[pairId] === pair?.right ? "correct" : "wrong";
  };

  const isRightUsed = (rightText: string) => {
    return Object.values(matches).includes(rightText);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="font-medium text-base">{q.question}</p>
        {q.hint && !submitted && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHint(!showHint)}
            className="text-muted-foreground"
            data-testid={`button-hint-${q.id}`}
          >
            <Lightbulb className="h-4 w-4 mr-1" />
            Hint
          </Button>
        )}
      </div>
      
      {showHint && q.hint && !submitted && (
        <div className="bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-200 p-3 rounded-lg text-sm">
          {q.hint}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground mb-2">Select an item:</p>
          {q.pairs.map((pair) => {
            const status = getMatchStatus(pair.id);
            const isSelected = selectedLeft === pair.id;
            const hasMatch = matches[pair.id];
            
            return (
              <div
                key={pair.id}
                onClick={() => handleLeftClick(pair.id)}
                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                  status === "correct" ? "bg-green-50 dark:bg-green-950 border-green-500" :
                  status === "wrong" ? "bg-red-50 dark:bg-red-950 border-red-500" :
                  isSelected ? "bg-primary/10 border-primary" :
                  hasMatch ? "bg-accent border-accent" :
                  "hover:bg-accent/50"
                }`}
                data-testid={`matching-left-${q.id}-${pair.id}`}
              >
                <span className="flex-1 font-medium">{pair.left}</span>
                {hasMatch && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <ArrowRight className="h-4 w-4" />
                    <span>{matches[pair.id]}</span>
                  </div>
                )}
                {status === "correct" && <CheckCircle className="h-5 w-5 text-green-600" />}
                {status === "wrong" && <XCircle className="h-5 w-5 text-red-600" />}
              </div>
            );
          })}
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground mb-2">Then select the match:</p>
          {shuffledRight.map((item) => {
            const used = isRightUsed(item.text);
            
            return (
              <div
                key={item.id}
                onClick={() => handleRightClick(item.text)}
                className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                  used ? "opacity-50 bg-muted" :
                  selectedLeft ? "cursor-pointer hover:bg-accent/50 border-primary/50" :
                  "opacity-70"
                }`}
                data-testid={`matching-right-${q.id}-${item.id}`}
              >
                <span className="flex-1">{item.text}</span>
                {used && <CheckCircle className="h-4 w-4 text-muted-foreground" />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function FillTableQuiz({ question, submitted, onAnswerChange }: QuizProps) {
  const q = question as FillTableQuestion;
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const allCorrect = q.items.every(item => placements[item.id] === item.categoryId);
    onAnswerChange(q.id, allCorrect && Object.keys(placements).length === q.items.length);
  }, [placements, q.id, q.items, onAnswerChange]);

  const handleItemClick = (itemId: string) => {
    if (submitted) return;
    setSelectedItem(selectedItem === itemId ? null : itemId);
  };

  const handleCategoryClick = (categoryId: string) => {
    if (submitted || !selectedItem) return;
    setPlacements(prev => ({ ...prev, [selectedItem]: categoryId }));
    setSelectedItem(null);
  };

  const getItemStatus = (itemId: string) => {
    if (!submitted) return "pending";
    const item = q.items.find(i => i.id === itemId);
    return placements[itemId] === item?.categoryId ? "correct" : "wrong";
  };

  const getItemsInCategory = (categoryId: string) => {
    return q.items.filter(item => placements[item.id] === categoryId);
  };

  const unplacedItems = q.items.filter(item => !placements[item.id]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="font-medium text-base">{q.question}</p>
        {q.hint && !submitted && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHint(!showHint)}
            className="text-muted-foreground"
            data-testid={`button-hint-${q.id}`}
          >
            <Lightbulb className="h-4 w-4 mr-1" />
            Hint
          </Button>
        )}
      </div>
      
      {showHint && q.hint && !submitted && (
        <div className="bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-200 p-3 rounded-lg text-sm">
          {q.hint}
        </div>
      )}

      {unplacedItems.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {unplacedItems.map((item) => (
            <Badge
              key={item.id}
              variant={selectedItem === item.id ? "default" : "secondary"}
              className="cursor-pointer px-3 py-1.5 text-sm"
              onClick={() => handleItemClick(item.id)}
              data-testid={`filltable-item-${q.id}-${item.id}`}
            >
              {item.text}
            </Badge>
          ))}
        </div>
      )}

      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${q.categories.length}, 1fr)` }}>
        {q.categories.map((category) => {
          const itemsInCat = getItemsInCategory(category.id);
          
          return (
            <Card
              key={category.id}
              onClick={() => handleCategoryClick(category.id)}
              className={`p-4 min-h-[120px] transition-colors ${
                selectedItem ? "cursor-pointer border-primary/50 hover:bg-accent/50" : ""
              }`}
              data-testid={`filltable-category-${q.id}-${category.id}`}
            >
              <p className="font-medium text-sm text-center mb-3 pb-2 border-b">
                {category.label}
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {itemsInCat.map((item) => {
                  const status = getItemStatus(item.id);
                  return (
                    <Badge
                      key={item.id}
                      variant="outline"
                      className={`px-2 py-1 ${
                        status === "correct" ? "bg-green-50 dark:bg-green-950 border-green-500 text-green-700 dark:text-green-300" :
                        status === "wrong" ? "bg-red-50 dark:bg-red-950 border-red-500 text-red-700 dark:text-red-300" :
                        ""
                      }`}
                    >
                      {item.text}
                      {status === "correct" && <CheckCircle className="h-3 w-3 ml-1" />}
                      {status === "wrong" && <XCircle className="h-3 w-3 ml-1" />}
                    </Badge>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function TrueFalseQuiz({ question, submitted, onAnswerChange }: QuizProps) {
  const q = question as TrueFalseQuestion;
  const [selected, setSelected] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  
  const isAskingForTrue = q.question.toLowerCase().includes("true");

  useEffect(() => {
    if (selected) {
      const selectedStatement = q.statements.find(s => s.id === selected);
      const isCorrect = selectedStatement?.isCorrect === isAskingForTrue;
      onAnswerChange(q.id, isCorrect);
    }
  }, [selected, q.id, q.statements, isAskingForTrue, onAnswerChange]);

  const getStatementStatus = (statement: { id: string; isCorrect: boolean }) => {
    if (!submitted) return "pending";
    const shouldSelect = statement.isCorrect === isAskingForTrue;
    if (selected === statement.id) {
      return shouldSelect ? "correct" : "wrong";
    }
    if (shouldSelect && selected !== statement.id) {
      return "missed";
    }
    return "neutral";
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="font-medium text-base">{q.question}</p>
        {q.hint && !submitted && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHint(!showHint)}
            className="text-muted-foreground"
            data-testid={`button-hint-${q.id}`}
          >
            <Lightbulb className="h-4 w-4 mr-1" />
            Hint
          </Button>
        )}
      </div>
      
      {showHint && q.hint && !submitted && (
        <div className="bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-200 p-3 rounded-lg text-sm">
          {q.hint}
        </div>
      )}

      <RadioGroup
        value={selected ?? ""}
        onValueChange={setSelected}
        disabled={submitted}
        className="space-y-2"
      >
        {q.statements.map((statement) => {
          const status = getStatementStatus(statement);
          
          return (
            <div
              key={statement.id}
              className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                status === "correct" ? "bg-green-50 dark:bg-green-950 border-green-500" :
                status === "wrong" ? "bg-red-50 dark:bg-red-950 border-red-500" :
                status === "missed" ? "bg-green-50/50 dark:bg-green-950/50 border-green-300" :
                selected === statement.id && !submitted ? "bg-accent border-accent" :
                "hover:bg-accent/50"
              }`}
            >
              <RadioGroupItem 
                value={statement.id} 
                id={`${q.id}-${statement.id}`}
                data-testid={`radio-${q.id}-${statement.id}`}
              />
              <Label htmlFor={`${q.id}-${statement.id}`} className="flex-1 cursor-pointer">
                {statement.text}
              </Label>
              {status === "correct" && <CheckCircle className="h-5 w-5 text-green-600" />}
              {status === "wrong" && <XCircle className="h-5 w-5 text-red-600" />}
              {status === "missed" && (
                <span className="text-xs text-green-600 font-medium">Correct answer</span>
              )}
            </div>
          );
        })}
      </RadioGroup>
    </div>
  );
}

export function QuizQuestion({ question, submitted, onAnswerChange }: QuizProps) {
  switch (question.type) {
    case "multipleChoice":
      return <MultipleChoiceQuiz question={question} submitted={submitted} onAnswerChange={onAnswerChange} />;
    case "ordering":
      return <OrderingQuiz question={question} submitted={submitted} onAnswerChange={onAnswerChange} />;
    case "matching":
      return <MatchingQuiz question={question} submitted={submitted} onAnswerChange={onAnswerChange} />;
    case "fillTable":
      return <FillTableQuiz question={question} submitted={submitted} onAnswerChange={onAnswerChange} />;
    case "trueFalse":
      return <TrueFalseQuiz question={question} submitted={submitted} onAnswerChange={onAnswerChange} />;
    default:
      return <div>Unknown question type</div>;
  }
}
