import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  GraduationCap, 
  ArrowLeft, 
  ArrowRight,
  CheckCircle,
  XCircle,
  BookOpen,
  Lightbulb,
  PenTool
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { GrammarLesson } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function GrammarPage() {
  const { t, language } = useLanguage();
  const [selectedLesson, setSelectedLesson] = useState<GrammarLesson | null>(null);
  const [exerciseMode, setExerciseMode] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const { data: lessons, isLoading } = useQuery<GrammarLesson[]>({
    queryKey: ["/api/grammar"],
  });

  const submitMutation = useMutation({
    mutationFn: async (data: { lessonId: string; score: number; total: number }) => {
      return apiRequest("POST", "/api/progress/quiz", {
        type: "grammar",
        itemId: data.lessonId,
        score: data.score,
        total: data.total,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
    },
  });

  const handleSelectLesson = (lesson: GrammarLesson) => {
    setSelectedLesson(lesson);
    setExerciseMode(false);
    setAnswers({});
    setSubmitted(false);
  };

  const handleBack = () => {
    if (exerciseMode) {
      setExerciseMode(false);
      setAnswers({});
      setSubmitted(false);
    } else {
      setSelectedLesson(null);
    }
  };

  const handleStartExercises = () => {
    setExerciseMode(true);
    setAnswers({});
    setSubmitted(false);
  };

  const handleAnswerChange = (exerciseId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [exerciseId]: parseInt(value) }));
  };

  const handleSubmit = () => {
    if (!selectedLesson) return;
    
    const correctCount = selectedLesson.exercises.filter(
      (ex) => answers[ex.id] === ex.correctAnswer
    ).length;

    submitMutation.mutate({
      lessonId: selectedLesson.id,
      score: correctCount,
      total: selectedLesson.exercises.length,
    });

    setSubmitted(true);
  };

  const getScore = () => {
    if (!selectedLesson) return { correct: 0, total: 0 };
    const correct = selectedLesson.exercises.filter(
      (ex) => answers[ex.id] === ex.correctAnswer
    ).length;
    return { correct, total: selectedLesson.exercises.length };
  };

  const getSectionIcon = (type: string) => {
    switch (type) {
      case "rule":
        return <Lightbulb className="h-5 w-5 text-amber-500" />;
      case "example":
        return <BookOpen className="h-5 w-5 text-blue-500" />;
      default:
        return <PenTool className="h-5 w-5 text-green-500" />;
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }

  if (selectedLesson) {
    const score = getScore();

    if (exerciseMode) {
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
              <h2 className="text-2xl font-bold">{selectedLesson.title}</h2>
              <p className="text-muted-foreground">{t("grammar.exercise")}</p>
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

          {submitted && (
            <Progress value={(score.correct / score.total) * 100} className="h-2" />
          )}

          <div className="space-y-6">
            {selectedLesson.exercises.map((exercise, exIndex) => {
              const isCorrect = submitted && answers[exercise.id] === exercise.correctAnswer;
              const isWrong = submitted && answers[exercise.id] !== undefined && answers[exercise.id] !== exercise.correctAnswer;

              return (
                <Card key={exercise.id} data-testid={`exercise-block-${exIndex}`}>
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      <span className="flex items-center justify-center h-8 w-8 rounded-full bg-primary text-primary-foreground text-sm font-medium shrink-0">
                        {exIndex + 1}
                      </span>
                      <CardTitle className="text-lg font-medium leading-relaxed">
                        {exercise.question}
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <RadioGroup
                      value={answers[exercise.id]?.toString()}
                      onValueChange={(value) => handleAnswerChange(exercise.id, value)}
                      disabled={submitted}
                      className="space-y-3"
                    >
                      {exercise.options.map((option, oIndex) => {
                        const isThisCorrect = submitted && oIndex === exercise.correctAnswer;
                        const isThisSelected = answers[exercise.id] === oIndex;
                        const isThisWrong = submitted && isThisSelected && oIndex !== exercise.correctAnswer;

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
                              id={`${exercise.id}-${oIndex}`}
                              data-testid={`radio-ex${exIndex}-o${oIndex}`}
                            />
                            <Label 
                              htmlFor={`${exercise.id}-${oIndex}`}
                              className="flex-1 cursor-pointer"
                              data-testid={`label-ex${exIndex}-o${oIndex}`}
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

                    {submitted && isWrong && (
                      <div className="p-4 bg-muted rounded-lg mt-4">
                        <p className="text-sm font-medium mb-1">{t("grammar.explanation")}:</p>
                        <p className="text-sm text-muted-foreground">{exercise.explanation}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="flex justify-end">
            {!submitted ? (
              <Button
                onClick={handleSubmit}
                disabled={Object.keys(answers).length !== selectedLesson.exercises.length}
                className="px-8"
                data-testid="button-submit"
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
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <Button
          variant="ghost"
          onClick={handleBack}
          className="gap-2"
          data-testid="button-back-to-lessons"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("common.back")}
        </Button>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <GraduationCap className="h-7 w-7" />
                </div>
                <div>
                  <CardTitle className="text-2xl" data-testid="text-lesson-title">
                    {selectedLesson.title}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {selectedLesson.description}
                  </CardDescription>
                </div>
              </div>
              <Button 
                onClick={handleStartExercises}
                className="gap-2"
                data-testid="button-start-exercises"
              >
                <PenTool className="h-4 w-4" />
                {t("grammar.exercise")} ({selectedLesson.exercises.length})
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {selectedLesson.content.map((section, index) => (
              <div 
                key={index}
                className={`p-6 rounded-lg ${
                  section.type === "rule" 
                    ? "bg-amber-50 dark:bg-amber-950/30 border-l-4 border-amber-500" 
                    : section.type === "example"
                    ? "bg-blue-50 dark:bg-blue-950/30 border-l-4 border-blue-500"
                    : "bg-muted"
                }`}
                data-testid={`section-${section.type}-${index}`}
              >
                <div className="flex items-center gap-2 mb-3">
                  {getSectionIcon(section.type)}
                  <span className="text-sm font-semibold uppercase tracking-wide">
                    {t(`grammar.${section.type}`)}
                  </span>
                </div>
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  {section.content.split('\n').map((line, i) => (
                    <p key={i} className="mb-2 last:mb-0">{line}</p>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold" data-testid="text-page-title">
          {t("grammar.title")}
        </h1>
        <p className="text-lg text-muted-foreground">
          {t("grammar.subtitle")}
        </p>
      </div>

      <Accordion type="single" collapsible className="space-y-4">
        {lessons?.map((lesson, index) => (
          <AccordionItem 
            key={lesson.id} 
            value={lesson.id}
            className="border rounded-lg px-4"
          >
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-4 text-left">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                  <span className="font-bold">{index + 1}</span>
                </div>
                <div>
                  <p className="font-semibold text-lg" data-testid={`text-lesson-title-${lesson.id}`}>{lesson.title}</p>
                  <p className="text-sm text-muted-foreground" data-testid={`text-lesson-desc-${lesson.id}`}>{lesson.description}</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <div className="ml-14 space-y-4">
                <div className="flex flex-wrap gap-3">
                  <Badge variant="outline">
                    {lesson.content.length} {t("common.lessons").toLowerCase()}
                  </Badge>
                  <Badge variant="outline">
                    {lesson.exercises.length} exercises
                  </Badge>
                </div>
                <Button
                  onClick={() => handleSelectLesson(lesson)}
                  className="gap-2"
                  data-testid={`button-start-lesson-${lesson.id}`}
                >
                  {t("common.start")} {t("common.lesson")}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {(!lessons || lessons.length === 0) && (
        <Card className="p-12 text-center">
          <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">{t("common.loading")}</p>
        </Card>
      )}
    </div>
  );
}
