import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { 
  Layers, 
  ArrowLeft, 
  ArrowRight,
  RotateCw,
  CheckCircle,
  XCircle,
  Utensils,
  Users,
  Home,
  Briefcase,
  GraduationCap,
  Car,
  ShoppingBag,
  Clock,
  Sun,
  Heart
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { VocabularyTheme, VocabularyWord } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";

const themeIcons: Record<string, any> = {
  food: Utensils,
  family: Users,
  home: Home,
  work: Briefcase,
  school: GraduationCap,
  transport: Car,
  shopping: ShoppingBag,
  time: Clock,
  weather: Sun,
  health: Heart,
};

type Mode = "browse" | "flashcards" | "quiz";

export default function VocabularyPage() {
  const { t, language } = useLanguage();
  const [selectedTheme, setSelectedTheme] = useState<VocabularyTheme | null>(null);
  const [mode, setMode] = useState<Mode>("browse");
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [shuffledWords, setShuffledWords] = useState<VocabularyWord[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<Array<{ word: VocabularyWord; options: string[] }>>([]);

  const { data: themes, isLoading } = useQuery<VocabularyTheme[]>({
    queryKey: ["/api/vocabulary"],
  });

  const submitMutation = useMutation({
    mutationFn: async (data: { themeId: string; score: number; total: number }) => {
      return apiRequest("POST", "/api/progress/quiz", {
        type: "vocabulary",
        itemId: data.themeId,
        score: data.score,
        total: data.total,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
    },
  });

  const generateQuizOptions = (correctWord: VocabularyWord, allWords: VocabularyWord[]): string[] => {
    const options = [correctWord.word];
    const otherWords = allWords.filter((w) => w.id !== correctWord.id);
    const shuffledOthers = [...otherWords].sort(() => Math.random() - 0.5).slice(0, 3);
    shuffledOthers.forEach((w) => options.push(w.word));
    return [...options].sort(() => Math.random() - 0.5);
  };

  useEffect(() => {
    if (selectedTheme && (mode === "quiz" || mode === "flashcards")) {
      const shuffled = [...selectedTheme.words].sort(() => Math.random() - 0.5);
      setShuffledWords(shuffled);
      
      if (mode === "quiz") {
        const questions = shuffled.map((word) => ({
          word,
          options: generateQuizOptions(word, selectedTheme.words),
        }));
        setQuizQuestions(questions);
      }
    }
  }, [selectedTheme, mode]);

  const handleSelectTheme = (theme: VocabularyTheme) => {
    setSelectedTheme(theme);
    setMode("browse");
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const handleBack = () => {
    if (mode !== "browse") {
      setMode("browse");
      setCurrentCardIndex(0);
      setIsFlipped(false);
      setQuizAnswers({});
      setQuizSubmitted(false);
    } else {
      setSelectedTheme(null);
    }
  };

  const handleStartFlashcards = () => {
    setMode("flashcards");
    setCurrentCardIndex(0);
    setIsFlipped(false);
  };

  const handleStartQuiz = () => {
    setMode("quiz");
    setCurrentCardIndex(0);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const handleNextCard = () => {
    if (!selectedTheme) return;
    if (currentCardIndex < shuffledWords.length - 1) {
      setCurrentCardIndex((prev) => prev + 1);
      setIsFlipped(false);
    }
  };

  const handlePrevCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex((prev) => prev - 1);
      setIsFlipped(false);
    }
  };

  const handleFlip = () => {
    setIsFlipped((prev) => !prev);
  };

  const handleQuizAnswer = (questionIndex: number, answerIndex: number) => {
    setQuizAnswers((prev) => ({ ...prev, [questionIndex]: answerIndex }));
  };

  const handleSubmitQuiz = () => {
    if (!selectedTheme || !quizQuestions.length) return;
    
    const correctCount = quizQuestions.filter((q, index) => {
      const selectedOptionIndex = quizAnswers[index];
      return selectedOptionIndex !== undefined && q.options[selectedOptionIndex] === q.word.word;
    }).length;

    submitMutation.mutate({
      themeId: selectedTheme.id,
      score: correctCount,
      total: quizQuestions.length,
    });

    setQuizSubmitted(true);
  };

  const getQuizScore = () => {
    if (!quizQuestions.length) return { correct: 0, total: 0 };
    const correct = quizQuestions.filter((q, index) => {
      const selectedOptionIndex = quizAnswers[index];
      return selectedOptionIndex !== undefined && q.options[selectedOptionIndex] === q.word.word;
    }).length;
    return { correct, total: quizQuestions.length };
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  if (selectedTheme) {
    const ThemeIcon = themeIcons[selectedTheme.icon] || Layers;

    if (mode === "flashcards") {
      const currentWord = shuffledWords[currentCardIndex];
      if (!currentWord) return null;

      return (
        <div className="p-6 max-w-2xl mx-auto space-y-6">
          <Button
            variant="ghost"
            onClick={handleBack}
            className="gap-2"
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("common.back")}
          </Button>

          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold">{selectedTheme.name}</h2>
            <p className="text-muted-foreground">
              {t("common.flashcards")} - {currentCardIndex + 1} {t("common.of")} {shuffledWords.length}
            </p>
            <Progress value={((currentCardIndex + 1) / shuffledWords.length) * 100} className="h-2" />
          </div>

          <div 
            className="relative h-80 cursor-pointer perspective-1000"
            onClick={handleFlip}
            data-testid="flashcard"
          >
            <div 
              className={`absolute inset-0 transition-all duration-500 transform-style-preserve-3d ${
                isFlipped ? "rotate-y-180" : ""
              }`}
              style={{
                transformStyle: "preserve-3d",
                transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
              }}
            >
              <Card 
                className="absolute inset-0 flex flex-col items-center justify-center p-8 backface-hidden"
                style={{ backfaceVisibility: "hidden" }}
              >
                <div className="text-6xl mb-6">
                  <ThemeIcon className="h-20 w-20 text-primary" />
                </div>
                <p className="text-4xl font-bold text-center">{currentWord.word}</p>
                <p className="text-sm text-muted-foreground mt-4">{t("vocabulary.flipCard")}</p>
              </Card>

              <Card 
                className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-primary text-primary-foreground"
                style={{ 
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
              >
                <p className="text-3xl font-bold text-center mb-4">
                  {currentWord.translation[language] || currentWord.translation.es || currentWord.word}
                </p>
                <div className="text-center mt-4 opacity-80">
                  <p className="text-sm font-medium">{t("vocabulary.example")}:</p>
                  <p className="text-base italic mt-1">{currentWord.example}</p>
                </div>
              </Card>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <Button
              variant="outline"
              onClick={handlePrevCard}
              disabled={currentCardIndex === 0}
              className="gap-2"
              data-testid="button-prev-card"
            >
              <ArrowLeft className="h-4 w-4" />
              {t("common.previous")}
            </Button>
            
            <Button
              size="icon"
              variant="ghost"
              onClick={handleFlip}
              data-testid="button-flip"
            >
              <RotateCw className="h-5 w-5" />
            </Button>

            <Button
              variant="outline"
              onClick={handleNextCard}
              disabled={currentCardIndex === shuffledWords.length - 1}
              className="gap-2"
              data-testid="button-next-card"
            >
              {t("common.next")}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      );
    }

    if (mode === "quiz") {
      const score = getQuizScore();
      
      if (!quizQuestions.length) {
        return (
          <div className="p-6 flex items-center justify-center">
            <Skeleton className="h-32 w-full max-w-md" />
          </div>
        );
      }

      return (
        <div className="p-6 max-w-3xl mx-auto space-y-6">
          <Button
            variant="ghost"
            onClick={handleBack}
            className="gap-2"
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("common.back")}
          </Button>

          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-2xl font-bold">{selectedTheme.name} {t("common.quiz")}</h2>
              <p className="text-muted-foreground">{t("vocabulary.chooseCorrect")}</p>
            </div>
            {quizSubmitted && (
              <Badge 
                variant={score.correct === score.total ? "default" : "secondary"}
                className="text-lg px-4 py-2"
                data-testid="badge-score"
              >
                {t("common.score")}: {score.correct}/{score.total}
              </Badge>
            )}
          </div>

          {quizSubmitted && (
            <Progress value={(score.correct / score.total) * 100} className="h-2" />
          )}

          <div className="space-y-6">
            {quizQuestions.map((q, qIndex) => {
              const isCorrect = quizSubmitted && quizAnswers[qIndex] === q.options.indexOf(q.word.word);
              const isWrong = quizSubmitted && quizAnswers[qIndex] !== undefined && quizAnswers[qIndex] !== q.options.indexOf(q.word.word);

              return (
                <Card key={qIndex} data-testid={`quiz-question-${qIndex}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center justify-center h-8 w-8 rounded-full bg-primary text-primary-foreground text-sm font-medium">
                        {qIndex + 1}
                      </span>
                      <div>
                        <CardTitle className="text-lg">
                          {q.word.translation[language] || q.word.translation.es || "?"}
                        </CardTitle>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <RadioGroup
                      value={quizAnswers[qIndex]?.toString()}
                      onValueChange={(value) => handleQuizAnswer(qIndex, parseInt(value))}
                      disabled={quizSubmitted}
                      className="grid grid-cols-2 gap-3"
                    >
                      {q.options.map((option, oIndex) => {
                        const isThisCorrect = quizSubmitted && option === q.word.word;
                        const isThisSelected = quizAnswers[qIndex] === oIndex;
                        const isThisWrong = quizSubmitted && isThisSelected && option !== q.word.word;

                        return (
                          <div 
                            key={oIndex}
                            className={`flex items-center gap-2 p-3 rounded-lg border transition-colors ${
                              isThisCorrect ? "bg-green-50 dark:bg-green-950 border-green-500" :
                              isThisWrong ? "bg-red-50 dark:bg-red-950 border-red-500" :
                              isThisSelected && !quizSubmitted ? "bg-accent border-accent" :
                              "hover:bg-accent/50"
                            }`}
                          >
                            <RadioGroupItem 
                              value={oIndex.toString()} 
                              id={`q${qIndex}-o${oIndex}`}
                              data-testid={`radio-q${qIndex}-o${oIndex}`}
                            />
                            <Label 
                              htmlFor={`q${qIndex}-o${oIndex}`}
                              className="flex-1 cursor-pointer font-medium"
                              data-testid={`label-q${qIndex}-o${oIndex}`}
                            >
                              {option}
                            </Label>
                            {quizSubmitted && isThisCorrect && (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            )}
                            {quizSubmitted && isThisWrong && (
                              <XCircle className="h-4 w-4 text-red-600" />
                            )}
                          </div>
                        );
                      })}
                    </RadioGroup>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="flex justify-end">
            {!quizSubmitted ? (
              <Button
                onClick={handleSubmitQuiz}
                disabled={Object.keys(quizAnswers).length !== shuffledWords.length}
                className="px-8"
                data-testid="button-submit-quiz"
              >
                {t("common.submit")}
              </Button>
            ) : (
              <Button
                onClick={handleBack}
                variant="outline"
                className="gap-2"
                data-testid="button-continue"
              >
                {t("common.continue")}
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        <Button
          variant="ghost"
          onClick={handleBack}
          className="gap-2"
          data-testid="button-back-to-themes"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("common.back")}
        </Button>

        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ThemeIcon className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-3xl font-bold" data-testid="text-theme-title">{selectedTheme.name}</h2>
              <p className="text-muted-foreground">
                {selectedTheme.words.length} {t("vocabulary.words")}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handleStartFlashcards}
              className="gap-2"
              data-testid="button-start-flashcards"
            >
              <RotateCw className="h-4 w-4" />
              {t("vocabulary.practiceFlashcards")}
            </Button>
            <Button
              onClick={handleStartQuiz}
              className="gap-2"
              data-testid="button-start-quiz"
            >
              {t("vocabulary.startQuiz")}
            </Button>
          </div>
        </div>

        <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {selectedTheme.words.map((word) => (
            <Card 
              key={word.id}
              className="hover-elevate transition-all"
              data-testid={`card-word-${word.id}`}
            >
              <CardContent className="p-6 text-center">
                <div className="h-24 flex items-center justify-center mb-4">
                  <ThemeIcon className="h-16 w-16 text-primary/30" />
                </div>
                <p className="text-xl font-bold mb-2" data-testid={`text-word-${word.id}`}>{word.word}</p>
                <p className="text-sm text-muted-foreground" data-testid={`text-translation-${word.id}`}>
                  {word.translation[language] || word.translation.es || "-"}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold" data-testid="text-page-title">
          {t("vocabulary.title")}
        </h1>
        <p className="text-lg text-muted-foreground">
          {t("vocabulary.subtitle")}
        </p>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">{t("vocabulary.themes")}</h2>
        <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {themes?.map((theme) => {
            const ThemeIcon = themeIcons[theme.icon] || Layers;
            return (
              <Card 
                key={theme.id}
                className="hover-elevate cursor-pointer transition-all"
                onClick={() => handleSelectTheme(theme)}
                data-testid={`card-theme-${theme.id}`}
              >
                <CardContent className="p-6 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary mx-auto mb-4">
                    <ThemeIcon className="h-8 w-8" />
                  </div>
                  <p className="font-semibold text-lg mb-1" data-testid={`text-theme-name-${theme.id}`}>{theme.name}</p>
                  <p className="text-sm text-muted-foreground" data-testid={`text-word-count-${theme.id}`}>
                    {theme.words.length} {t("vocabulary.words")}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {(!themes || themes.length === 0) && (
        <Card className="p-12 text-center">
          <Layers className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">{t("common.loading")}</p>
        </Card>
      )}
    </div>
  );
}
