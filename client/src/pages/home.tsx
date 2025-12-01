import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  BookOpen, 
  MessageCircle, 
  Layers, 
  GraduationCap,
  Sparkles,
  Globe,
  TrendingUp,
  Heart
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function HomePage() {
  const { t } = useLanguage();

  const features = [
    {
      icon: BookOpen,
      titleKey: "nav.reading",
      descKey: "home.readingDesc",
      href: "/reading",
    },
    {
      icon: MessageCircle,
      titleKey: "nav.dialogues",
      descKey: "home.dialoguesDesc",
      href: "/dialogues",
    },
    {
      icon: Layers,
      titleKey: "nav.vocabulary",
      descKey: "home.vocabularyDesc",
      href: "/vocabulary",
    },
    {
      icon: GraduationCap,
      titleKey: "nav.grammar",
      descKey: "home.grammarDesc",
      href: "/grammar",
    },
  ];

  const benefits = [
    {
      icon: Sparkles,
      titleKey: "home.benefitBeginner",
      descKey: "home.benefitBeginnerDesc",
    },
    {
      icon: Globe,
      titleKey: "home.benefitLanguage",
      descKey: "home.benefitLanguageDesc",
    },
    {
      icon: TrendingUp,
      titleKey: "home.benefitProgress",
      descKey: "home.benefitProgressDesc",
    },
    {
      icon: Heart,
      titleKey: "home.benefitFree",
      descKey: "home.benefitFreeDesc",
    },
  ];

  return (
    <div className="min-h-full">
      <section className="relative py-16 md:py-24 px-6 bg-gradient-to-br from-primary/10 via-background to-primary/5">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Sparkles className="h-4 w-4" />
            <span>{t("home.tagline")}</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
            {t("home.headline")}{" "}
            <span className="text-primary">{t("home.headlineHighlight")}</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {t("home.subtitle")}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <a href="/api/login">
              <Button size="lg" className="text-lg px-8 py-6" data-testid="button-get-started">
                {t("home.signUp")}
              </Button>
            </a>
            <Link href="/reading">
              <Button variant="outline" size="lg" className="text-lg px-8 py-6" data-testid="button-explore">
                {t("home.explore")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold">{t("home.featuresTitle")}</h2>
            <p className="text-muted-foreground text-lg">{t("home.featuresSubtitle")}</p>
          </div>
          
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Link key={feature.href} href={feature.href}>
                  <Card 
                    className="h-full hover-elevate cursor-pointer transition-all group"
                    data-testid={`card-feature-${index}`}
                  >
                    <CardContent className="p-6 space-y-4">
                      <div className="inline-flex p-3 rounded-xl bg-primary/15 text-primary">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-xl font-semibold group-hover:text-primary transition-colors">
                          {t(feature.titleKey)}
                        </h3>
                        <p className="text-muted-foreground">
                          {t(feature.descKey)}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 px-6 bg-muted/30">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold">{t("home.whyTitle")}</h2>
            <p className="text-muted-foreground text-lg">{t("home.whySubtitle")}</p>
          </div>
          
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div 
                  key={index} 
                  className="text-center space-y-3 p-6"
                  data-testid={`benefit-${index}`}
                >
                  <div className="inline-flex p-3 rounded-full bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold text-lg">{t(benefit.titleKey)}</h3>
                  <p className="text-muted-foreground text-sm">{t(benefit.descKey)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <h2 className="text-3xl font-bold">{t("home.ctaTitle")}</h2>
          <p className="text-muted-foreground text-lg">
            {t("home.ctaSubtitle")}
          </p>
          <a href="/api/login">
            <Button size="lg" className="text-lg px-8 py-6" data-testid="button-cta-bottom">
              {t("home.signUp")}
            </Button>
          </a>
        </div>
      </section>

      <footer className="py-8 px-6 border-t">
        <div className="max-w-6xl mx-auto text-center text-muted-foreground text-sm">
          <p>{t("home.footer")}</p>
        </div>
      </footer>
    </div>
  );
}
