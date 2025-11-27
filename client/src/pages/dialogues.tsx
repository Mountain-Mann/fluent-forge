import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  CheckCircle, 
  XCircle, 
  MessageCircle, 
  ArrowLeft, 
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  Volume2
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Dialogue } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";

const speakerColors = [
  "bg-blue-500",
  "bg-green-500",
  "bg-purple-500",
  "bg-orange-500",
];

export default function DialoguesPage() {
  const { t, language } = useLanguage();
  const [selectedDialogue, setSelectedDialogue] = useState<Dialogue | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLineIndex, setCurrentLineIndex] = useState(-1);

  const playInterval = useRef<NodeJS.Timeout | null>(null);

  const { data: dialogues, isLoading } = useQuery<Dialogue[]>({
    queryKey: ["/api/dialogues"],
  });

  const submitMutation = useMutation({
    mutationFn: async (data: { dialogueId: string; score: number; total: number }) => {
      return apiRequest("POST", "/api/progress/quiz", {
        type: "dialogue",
        itemId: data.dialogueId,
        score: data.score,
        total: data.total,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
    },
  });

  const handleSelectDialogue = (dialogue: Dialogue) => {
    setSelectedDialogue(dialogue);
    setAnswers({});
    setSubmitted(false);
    setShowResults(false);
    setCurrentLineIndex(-1);
    setIsPlaying(false);
  };

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: parseInt(value) }));
  };

  const handleSubmit = () => {
    if (!selectedDialogue) return;
    
    const correctCount = selectedDialogue.questions.filter(
      (q) => answers[q.id] === q.correctAnswer
    ).length;

    submitMutation.mutate({
      dialogueId: selectedDialogue.id,
      score: correctCount,
      total: selectedDialogue.questions.length,
    });

    setSubmitted(true);
    setShowResults(true);
  };

  const handleBack = () => {
    if (playInterval.current) {
      clearInterval(playInterval.current);
    }
    setSelectedDialogue(null);
    setAnswers({});
    setSubmitted(false);
    setShowResults(false);
    setIsPlaying(false);
    setCurrentLineIndex(-1);
  };

  const handlePlayPause = () => {
    if (!selectedDialogue) return;

    if (isPlaying) {
      if (playInterval.current) {
        clearInterval(playInterval.current);
      }
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      let lineIdx = currentLineIndex < 0 ? 0 : currentLineIndex;
      setCurrentLineIndex(lineIdx);

      playInterval.current = setInterval(() => {
        lineIdx++;
        if (lineIdx >= selectedDialogue.lines.length) {
          if (playInterval.current) {
            clearInterval(playInterval.current);
          }
          setIsPlaying(false);
          setCurrentLineIndex(-1);
        } else {
          setCurrentLineIndex(lineIdx);
        }
      }, 2000);
    }
  };

  const handleReplay = () => {
    if (playInterval.current) {
      clearInterval(playInterval.current);
    }
    setCurrentLineIndex(-1);
    setIsPlaying(false);
  };

  const getScore = () => {
    if (!selectedDialogue) return { correct: 0, total: 0 };
    const correct = selectedDialogue.questions.filter(
      (q) => answers[q.id] === q.correctAnswer
    ).length;
    return { correct, total: selectedDialogue.questions.length };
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

  if (selectedDialogue) {
    const score = getScore();
    
    return (
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        <Button
          variant="ghost"
          onClick={handleBack}
          className="gap-2"
          data-testid="button-back-to-dialogues"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("common.back")}
        </Button>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <CardTitle className="text-2xl" data-testid="text-dialogue-title">
                      {selectedDialogue.title}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {selectedDialogue.description}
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
                <div className="flex items-center gap-3 mb-6 p-3 bg-muted rounded-lg">
                  <Button
                    size="icon"
                    variant={isPlaying ? "default" : "outline"}
                    onClick={handlePlayPause}
                    data-testid="button-play-pause"
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={handleReplay}
                    data-testid="button-replay"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                  <div className="flex-1 flex items-center gap-2">
                    <Volume2 className="h-4 w-4 text-muted-foreground" />
                    <Progress 
                      value={currentLineIndex >= 0 ? ((currentLineIndex + 1) / selectedDialogue.lines.length) * 100 : 0} 
                      className="h-2"
                    />
                  </div>
                </div>

                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                  {selectedDialogue.lines.map((line, index) => {
                    const isLeft = line.speaker === 0;
                    const isActive = index === currentLineIndex;
                    
                    return (
                      <div
                        key={index}
                        className={`flex gap-3 ${isLeft ? "" : "flex-row-reverse"}`}
                        data-testid={`dialogue-line-${index}`}
                      >
                        <Avatar className={`h-10 w-10 ${speakerColors[line.speaker % speakerColors.length]}`}>
                          <AvatarFallback className="text-white text-sm font-medium">
                            {selectedDialogue.speakers[line.speaker]?.charAt(0) || "?"}
                          </AvatarFallback>
                        </Avatar>
                        <div 
                          className={`max-w-[75%] p-4 rounded-2xl transition-all ${
                            isLeft 
                              ? "bg-muted rounded-tl-sm" 
                              : "bg-primary text-primary-foreground rounded-tr-sm"
                          } ${isActive ? "ring-2 ring-primary ring-offset-2" : ""}`}
                        >
                          <p className="text-xs font-medium mb-1 opacity-70">
                            {selectedDialogue.speakers[line.speaker]}
                          </p>
                          <p className="text-base leading-relaxed">{line.text}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Accordion type="single" defaultValue="questions" collapsible>
              <AccordionItem value="questions">
                <AccordionTrigger className="text-xl font-semibold px-4">
                  {t("dialogue.questions")}
                </AccordionTrigger>
                <AccordionContent>
                  <Card>
                    <CardContent className="pt-6 space-y-6">
                      {selectedDialogue.questions.map((question, qIndex) => {
                        const isCorrect = submitted && answers[question.id] === question.correctAnswer;
                        const isWrong = submitted && answers[question.id] !== undefined && answers[question.id] !== question.correctAnswer;
                        
                        return (
                          <div 
                            key={question.id} 
                            className="space-y-3"
                            data-testid={`question-block-${qIndex}`}
                          >
                            <div className="flex items-start gap-3">
                              <span className="flex items-center justify-center h-6 w-6 rounded-full bg-primary text-primary-foreground text-xs font-medium shrink-0">
                                {qIndex + 1}
                              </span>
                              <p className="text-sm font-medium" data-testid={`text-question-${qIndex}`}>
                                {question.question}
                              </p>
                            </div>
                            
                            <RadioGroup
                              value={answers[question.id]?.toString()}
                              onValueChange={(value) => handleAnswerChange(question.id, value)}
                              disabled={submitted}
                              className="space-y-2 ml-9"
                            >
                              {question.options.map((option, oIndex) => {
                                const isThisCorrect = submitted && oIndex === question.correctAnswer;
                                const isThisSelected = answers[question.id] === oIndex;
                                const isThisWrong = submitted && isThisSelected && oIndex !== question.correctAnswer;
                                
                                return (
                                  <div 
                                    key={oIndex}
                                    className={`flex items-center gap-2 p-2 rounded-md border text-sm transition-colors ${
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
                                      className="flex-1 cursor-pointer text-sm"
                                      data-testid={`label-q${qIndex}-o${oIndex}`}
                                    >
                                      {option}
                                    </Label>
                                    {submitted && isThisCorrect && (
                                      <CheckCircle className="h-4 w-4 text-green-600" />
                                    )}
                                    {submitted && isThisWrong && (
                                      <XCircle className="h-4 w-4 text-red-600" />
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
                            disabled={Object.keys(answers).length !== selectedDialogue.questions.length}
                            className="px-6"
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
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold" data-testid="text-page-title">
          {t("dialogue.title")}
        </h1>
        <p className="text-lg text-muted-foreground">
          {t("dialogue.subtitle")}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {dialogues?.map((dialogue) => (
          <Card 
            key={dialogue.id}
            className="hover-elevate cursor-pointer transition-all"
            onClick={() => handleSelectDialogue(dialogue)}
            data-testid={`card-dialogue-${dialogue.id}`}
          >
            <CardHeader>
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                  <MessageCircle className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <CardTitle className="text-lg font-semibold leading-tight" data-testid={`text-title-${dialogue.id}`}>
                    {dialogue.title}
                  </CardTitle>
                  <CardDescription data-testid={`text-description-${dialogue.id}`}>
                    {dialogue.description}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 flex-wrap">
                {dialogue.speakers.map((speaker, i) => (
                  <Badge key={i} variant="outline" className="text-xs">
                    {speaker}
                  </Badge>
                ))}
                <span className="text-xs text-muted-foreground ml-auto">
                  {dialogue.lines.length} lines
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {(!dialogues || dialogues.length === 0) && (
        <Card className="p-12 text-center">
          <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">{t("common.loading")}</p>
        </Card>
      )}
    </div>
  );
}
