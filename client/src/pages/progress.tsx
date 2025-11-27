import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  BarChart3, 
  BookOpen, 
  MessageCircle, 
  Layers, 
  GraduationCap,
  Trophy,
  Target,
  TrendingUp,
  LogIn
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { UserProgressData, QuizScoreData } from "@shared/schema";

interface ProgressStats {
  readingTotal: number;
  dialoguesTotal: number;
  vocabularyTotal: number;
  grammarTotal: number;
}

export default function ProgressPage() {
  const { t } = useLanguage();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const { data: progress, isLoading: progressLoading } = useQuery<UserProgressData>({
    queryKey: ["/api/progress"],
    enabled: isAuthenticated,
  });

  const { data: stats, isLoading: statsLoading } = useQuery<ProgressStats>({
    queryKey: ["/api/progress/stats"],
  });

  const isLoading = authLoading || (isAuthenticated && (progressLoading || statsLoading));

  const getProgressPercentage = (completed: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((completed / total) * 100);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { 
      month: "short", 
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getScoreColor = (score: number, total: number) => {
    const percentage = (score / total) * 100;
    if (percentage >= 80) return "text-green-600";
    if (percentage >= 60) return "text-amber-600";
    return "text-red-600";
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "reading":
        return <BookOpen className="h-4 w-4" />;
      case "dialogue":
        return <MessageCircle className="h-4 w-4" />;
      case "vocabulary":
        return <Layers className="h-4 w-4" />;
      case "grammar":
        return <GraduationCap className="h-4 w-4" />;
      default:
        return <Target className="h-4 w-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const hasProgress = progress && (
    progress.readingCompleted.length > 0 ||
    progress.dialoguesCompleted.length > 0 ||
    progress.vocabularyMastered.length > 0 ||
    progress.grammarCompleted.length > 0 ||
    progress.quizScores.length > 0
  );

  const progressCards = [
    {
      title: t("progress.readingProgress"),
      icon: BookOpen,
      completed: progress?.readingCompleted.length || 0,
      total: stats?.readingTotal || 0,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: t("progress.dialogueProgress"),
      icon: MessageCircle,
      completed: progress?.dialoguesCompleted.length || 0,
      total: stats?.dialoguesTotal || 0,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      title: t("progress.vocabularyProgress"),
      icon: Layers,
      completed: progress?.vocabularyMastered.length || 0,
      total: stats?.vocabularyTotal || 0,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
    {
      title: t("progress.grammarProgress"),
      icon: GraduationCap,
      completed: progress?.grammarCompleted.length || 0,
      total: stats?.grammarTotal || 0,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
    },
  ];

  const overallProgress = progressCards.reduce((acc, card) => {
    acc.completed += card.completed;
    acc.total += card.total;
    return acc;
  }, { completed: 0, total: 0 });

  return (
    <div className="p-6 space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold" data-testid="text-page-title">
          {t("progress.title")}
        </h1>
        <p className="text-lg text-muted-foreground">
          {t("progress.subtitle")}
        </p>
      </div>

      {!isAuthenticated ? (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
              <LogIn className="h-10 w-10 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-2">{t("auth.loginRequired")}</h2>
              <p className="text-muted-foreground mb-4">{t("progress.keepLearning")}</p>
              <Button
                onClick={() => {
                  window.location.href = "/api/login";
                }}
                className="gap-2"
                data-testid="button-login-progress"
              >
                <LogIn className="h-4 w-4" />
                {t("auth.login")}
              </Button>
            </div>
          </div>
        </Card>
      ) : !hasProgress ? (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
              <TrendingUp className="h-10 w-10 text-muted-foreground" />
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-2">{t("progress.noProgress")}</h2>
              <p className="text-muted-foreground">{t("progress.keepLearning")}</p>
            </div>
          </div>
        </Card>
      ) : (
        <>
          <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-center gap-6">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shrink-0">
                  <Trophy className="h-8 w-8" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground mb-1">Overall Progress</p>
                  <div className="flex items-center gap-4">
                    <Progress 
                      value={getProgressPercentage(overallProgress.completed, overallProgress.total)} 
                      className="h-3 flex-1"
                    />
                    <span className="text-2xl font-bold">
                      {getProgressPercentage(overallProgress.completed, overallProgress.total)}%
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {overallProgress.completed} of {overallProgress.total} items completed
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {progressCards.map((card) => {
              const Icon = card.icon;
              const percentage = getProgressPercentage(card.completed, card.total);
              
              return (
                <Card key={card.title} data-testid={`card-progress-${card.title.toLowerCase().replace(/\s/g, '-')}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.bgColor} ${card.color}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium truncate" data-testid={`text-progress-title-${card.title.toLowerCase().replace(/\s/g, '-')}`}>{card.title}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-end justify-between">
                        <span className="text-3xl font-bold" data-testid={`text-percentage-${card.title.toLowerCase().replace(/\s/g, '-')}`}>{percentage}%</span>
                        <span className="text-sm text-muted-foreground" data-testid={`text-count-${card.title.toLowerCase().replace(/\s/g, '-')}`}>
                          {card.completed}/{card.total}
                        </span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {progress?.quizScores && progress.quizScores.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  {t("progress.recentScores")}
                </CardTitle>
                <CardDescription>
                  Your latest quiz and exercise results
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {progress.quizScores.slice(-10).reverse().map((score: QuizScoreData, index: number) => (
                    <div 
                      key={index}
                      className="flex items-center gap-4 p-3 rounded-lg bg-muted/50"
                      data-testid={`score-entry-${index}`}
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-background">
                        {getTypeIcon(score.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs capitalize">
                            {score.type}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(score.completedAt)}
                          </span>
                        </div>
                      </div>
                      <div className={`text-lg font-bold ${getScoreColor(score.score, score.total)}`} data-testid={`text-score-${index}`}>
                        {score.score}/{score.total}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
