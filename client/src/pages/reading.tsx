import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { BookOpen, ArrowLeft, ArrowRight, Sparkles, FileText } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ReadingPassage } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { QuizQuestion } from "@/components/quiz/QuizComponents";
import { AudioPlayer, HighlightedText } from "@/components/reading/AudioPlayer";

export default function ReadingPage() {
  const { t } = useLanguage();
  const [selectedPassage, setSelectedPassage] = useState<ReadingPassage | null>(null);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [highlightedWord, setHighlightedWord] = useState<{ sectionId: string; wordIndex: number } | null>(null);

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
    setActiveSection(passage.sections[0]?.id || null);
    setHighlightedWord(null);
  };

  const handleAnswerChange = useCallback((questionId: string, isCorrect: boolean) => {
    setAnswers((prev) => ({ ...prev, [questionId]: isCorrect }));
  }, []);

  const handleSubmit = () => {
    if (!selectedPassage) return;
    
    const correctCount = Object.values(answers).filter(Boolean).length;

    submitMutation.mutate({
      passageId: selectedPassage.id,
      score: correctCount,
      total: selectedPassage.questions.length,
    });

    setSubmitted(true);
  };

  const handleBack = () => {
    setSelectedPassage(null);
    setAnswers({});
    setSubmitted(false);
    setActiveSection(null);
    setHighlightedWord(null);
  };

  const handleWordHighlight = useCallback((sectionId: string, wordIndex: number) => {
    setHighlightedWord({ sectionId, wordIndex });
  }, []);

  const handleSectionChange = useCallback((sectionId: string) => {
    setActiveSection(sectionId);
  }, []);

  const getScore = () => {
    if (!selectedPassage) return { correct: 0, total: 0 };
    const correct = Object.values(answers).filter(Boolean).length;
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
    const allAnswered = Object.keys(answers).length === selectedPassage.questions.length;
    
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
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {selectedPassage.category}
                  </Badge>
                  <Badge variant="secondary" className="text-xs">
                    {selectedPassage.level}
                  </Badge>
                </div>
                <CardTitle className="text-2xl font-serif" data-testid="text-passage-title">
                  {selectedPassage.title}
                </CardTitle>
                <CardDescription>
                  {selectedPassage.description}
                </CardDescription>
              </div>
              {submitted && (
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
          
          <CardContent className="space-y-6">
            <AudioPlayer 
              sections={selectedPassage.sections}
              onWordHighlight={handleWordHighlight}
              onSectionChange={handleSectionChange}
            />
            
            <div className="space-y-4">
              {selectedPassage.sections.map((section) => (
                <div 
                  key={section.id}
                  className={`flex gap-4 p-4 rounded-lg transition-colors ${
                    activeSection === section.id ? "bg-primary/5" : ""
                  }`}
                  data-testid={`section-${section.id}`}
                >
                  <span className="flex items-center justify-center h-8 w-8 rounded-full bg-primary/10 text-primary text-sm font-semibold shrink-0">
                    {section.id}
                  </span>
                  <p className="prose dark:prose-invert font-serif leading-relaxed text-lg flex-1">
                    <HighlightedText
                      text={section.content}
                      highlightedWordIndex={highlightedWord?.sectionId === section.id ? highlightedWord.wordIndex : -1}
                      isActive={activeSection === section.id}
                    />
                  </p>
                </div>
              ))}
            </div>

            {selectedPassage.funFact && (
              <div className="flex gap-3 p-4 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-800">
                <Sparkles className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-amber-800 dark:text-amber-200 text-sm mb-1">Fun Fact</p>
                  <p className="text-amber-700 dark:text-amber-300 text-sm">{selectedPassage.funFact}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {t("reading.questions")}
              </CardTitle>
              <Badge variant="outline">
                {selectedPassage.questions.length} questions
              </Badge>
            </div>
            {submitted && (
              <Progress 
                value={(score.correct / score.total) * 100} 
                className="h-2 mt-2"
              />
            )}
          </CardHeader>
          <CardContent className="space-y-8">
            {selectedPassage.questions.map((question, qIndex) => (
              <div key={question.id} className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="flex items-center justify-center h-7 w-7 rounded-full bg-primary text-primary-foreground text-sm font-medium shrink-0">
                    {qIndex + 1}
                  </span>
                  <Badge variant="outline" className="text-xs capitalize">
                    {question.type === "multipleChoice" ? "Multiple Choice" :
                     question.type === "ordering" ? "Put in Order" :
                     question.type === "matching" ? "Matching" :
                     question.type === "fillTable" ? "Categorize" :
                     question.type === "trueFalse" ? "True or False" :
                     question.type}
                  </Badge>
                </div>
                
                <div className="ml-10">
                  <QuizQuestion
                    question={question}
                    submitted={submitted}
                    onAnswerChange={handleAnswerChange}
                  />
                </div>
                
                {qIndex < selectedPassage.questions.length - 1 && (
                  <Separator className="mt-6" />
                )}
              </div>
            ))}

            <div className="flex justify-end pt-4">
              {!submitted ? (
                <Button
                  onClick={handleSubmit}
                  disabled={!allAnswered}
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
                  <CardTitle className="text-lg font-semibold leading-tight" data-testid={`text-title-${passage.id}`}>
                    {passage.title}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="text-xs shrink-0">
                      {passage.category}
                    </Badge>
                    <Badge variant="secondary" className="text-xs shrink-0" data-testid={`badge-level-${passage.id}`}>
                      {passage.level}
                    </Badge>
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-preview-${passage.id}`}>
                {passage.description}
              </p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>{passage.sections.length} sections</span>
                <span>{passage.questions.length} questions</span>
              </div>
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
