import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, XCircle, BookOpen, ArrowLeft, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ReadingPassage } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function ReadingPage() {
  const { t, language } = useLanguage();
  const [selectedPassage, setSelectedPassage] = useState<ReadingPassage | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const { data: passages, isLoading } = useQuery<ReadingPassage[]>({
    queryKey: ["/api/readings"],
  });

  const submitMutation = useMutation({
    mutationFn: async (data: { passageId: string; score: number; total: number }) => {
      return apiRequest("POST", "/api/progress/quiz", {
        type: "reading",
        itemId: data.passageId,
        score: data.score,
        total: data.total,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
    },
  });

  const handleSelectPassage = (passage: ReadingPassage) => {
    setSelectedPassage(passage);
    setAnswers({});
    setSubmitted(false);
    setShowResults(false);
  };

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: parseInt(value) }));
  };

  const handleSubmit = () => {
    if (!selectedPassage) return;
    
    const correctCount = selectedPassage.questions.filter(
      (q) => answers[q.id] === q.correctAnswer
    ).length;

    submitMutation.mutate({
      passageId: selectedPassage.id,
      score: correctCount,
      total: selectedPassage.questions.length,
    });

    setSubmitted(true);
    setShowResults(true);
  };

  const handleBack = () => {
    setSelectedPassage(null);
    setAnswers({});
    setSubmitted(false);
    setShowResults(false);
  };

  const getScore = () => {
    if (!selectedPassage) return { correct: 0, total: 0 };
    const correct = selectedPassage.questions.filter(
      (q) => answers[q.id] === q.correctAnswer
    ).length;
    return { correct, total: selectedPassage.questions.length };
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  if (selectedPassage) {
    const score = getScore();
    
    return (
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <Button
          variant="ghost"
          onClick={handleBack}
          className="gap-2"
          data-testid="button-back-to-readings"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("common.back")}
        </Button>

        <Card className="shadow-md">
          <CardHeader>
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <CardTitle className="text-2xl font-serif" data-testid="text-passage-title">
                  {selectedPassage.title}
                </CardTitle>
                <CardDescription className="mt-1">
                  <Badge variant="secondary" className="text-xs">
                    {selectedPassage.level}
                  </Badge>
                </CardDescription>
              </div>
              {showResults && (
                <Badge 
                  variant={score.correct === score.total ? "default" : "secondary"}
                  className="text-lg px-4 py-2"
                  data-testid="badge-score"
                >
                  {t("common.score")}: {score.correct}/{score.total}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div 
              className="prose prose-lg dark:prose-invert max-w-none font-serif leading-relaxed text-lg"
              data-testid="text-passage-content"
            >
              {selectedPassage.content.split('\n').map((paragraph, i) => (
                <p key={i} className="mb-4">{paragraph}</p>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">{t("reading.questions")}</CardTitle>
            {showResults && (
              <Progress 
                value={(score.correct / score.total) * 100} 
                className="h-2 mt-2"
              />
            )}
          </CardHeader>
          <CardContent className="space-y-8">
            {selectedPassage.questions.map((question, qIndex) => {
              const isCorrect = submitted && answers[question.id] === question.correctAnswer;
              const isWrong = submitted && answers[question.id] !== undefined && answers[question.id] !== question.correctAnswer;
              
              return (
                <div 
                  key={question.id} 
                  className="space-y-4"
                  data-testid={`question-block-${qIndex}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="flex items-center justify-center h-7 w-7 rounded-full bg-primary text-primary-foreground text-sm font-medium shrink-0">
                      {qIndex + 1}
                    </span>
                    <p className="text-base font-medium pt-0.5" data-testid={`text-question-${qIndex}`}>
                      {question.question}
                    </p>
                  </div>
                  
                  <RadioGroup
                    value={answers[question.id]?.toString()}
                    onValueChange={(value) => handleAnswerChange(question.id, value)}
                    disabled={submitted}
                    className="space-y-3 ml-10"
                  >
                    {question.options.map((option, oIndex) => {
                      const isThisCorrect = submitted && oIndex === question.correctAnswer;
                      const isThisSelected = answers[question.id] === oIndex;
                      const isThisWrong = submitted && isThisSelected && oIndex !== question.correctAnswer;
                      
                      return (
                        <div 
                          key={oIndex}
                          className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                            isThisCorrect ? "bg-green-50 dark:bg-green-950 border-green-500" :
                            isThisWrong ? "bg-red-50 dark:bg-red-950 border-red-500" :
                            isThisSelected && !submitted ? "bg-accent border-accent" :
                            "hover:bg-accent/50"
                          }`}
                        >
                          <RadioGroupItem 
                            value={oIndex.toString()} 
                            id={`${question.id}-${oIndex}`}
                            data-testid={`radio-q${qIndex}-o${oIndex}`}
                          />
                          <Label 
                            htmlFor={`${question.id}-${oIndex}`}
                            className="flex-1 cursor-pointer text-base"
                            data-testid={`label-q${qIndex}-o${oIndex}`}
                          >
                            {option}
                          </Label>
                          {submitted && isThisCorrect && (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          )}
                          {submitted && isThisWrong && (
                            <XCircle className="h-5 w-5 text-red-600" />
                          )}
                        </div>
                      );
                    })}
                  </RadioGroup>
                </div>
              );
            })}

            <div className="flex justify-end pt-4">
              {!submitted ? (
                <Button
                  onClick={handleSubmit}
                  disabled={Object.keys(answers).length !== selectedPassage.questions.length}
                  className="px-8"
                  data-testid="button-check-answers"
                >
                  {t("reading.checkAnswers")}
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
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold" data-testid="text-page-title">
          {t("reading.title")}
        </h1>
        <p className="text-lg text-muted-foreground">
          {t("reading.subtitle")}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {passages?.map((passage) => (
          <Card 
            key={passage.id}
            className="hover-elevate cursor-pointer transition-all"
            onClick={() => handleSelectPassage(passage)}
            data-testid={`card-passage-${passage.id}`}
          >
            <CardHeader>
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                  <BookOpen className="h-6 w-6" />
                </div>
                <div className="space-y-1 min-w-0 flex-1">
                  <CardTitle className="text-lg font-semibold leading-tight truncate" data-testid={`text-title-${passage.id}`}>
                    {passage.title}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="text-xs shrink-0" data-testid={`badge-level-${passage.id}`}>
                      {passage.level}
                    </Badge>
                    <span className="text-xs whitespace-nowrap" data-testid={`text-question-count-${passage.id}`}>
                      {passage.questions.length} {t("common.question").toLowerCase()}s
                    </span>
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground line-clamp-3 font-serif" data-testid={`text-preview-${passage.id}`}>
                {passage.content.substring(0, 150)}...
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {(!passages || passages.length === 0) && (
        <Card className="p-12 text-center">
          <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">{t("common.loading")}</p>
        </Card>
      )}
    </div>
  );
}
