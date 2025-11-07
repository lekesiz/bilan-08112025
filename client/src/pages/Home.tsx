import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { Brain, Calendar, FileText, MessageSquare, TrendingUp, Users } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && isAuthenticated && user) {
      // Rediriger vers le dashboard approprié selon le rôle
      if (user.role === 'admin') {
        setLocation('/admin/dashboard');
      } else if (user.role === 'consultant') {
        setLocation('/consultant/dashboard');
      } else {
        setLocation('/beneficiaire/dashboard');
      }
    }
  }, [loading, isAuthenticated, user, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={APP_LOGO} alt={APP_TITLE} className="h-10 w-10 rounded-lg" />
            <span className="text-xl font-bold">{APP_TITLE}</span>
          </div>
          <Button asChild>
            <a href={getLoginUrl()}>Se connecter</a>
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container py-20 md:py-32">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl mb-6">
            Votre bilan de compétences,
            <span className="text-primary"> propulsé par l'IA</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            BilanCompetence.AI digitalise et modernise le processus de bilan de compétences en combinant l'expertise humaine des consultants et la puissance de l'intelligence artificielle.
          </p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" asChild>
              <a href={getLoginUrl()}>Commencer mon bilan</a>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="#fonctionnalites">Découvrir</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="fonctionnalites" className="container py-20 bg-background">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Fonctionnalités clés</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Une plateforme complète pour accompagner votre reconversion professionnelle
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <Card>
            <CardHeader>
              <Brain className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Analyse IA des compétences</CardTitle>
              <CardDescription>
                Identification automatique de vos compétences techniques, transversales et comportementales grâce à l'intelligence artificielle.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <TrendingUp className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Recommandations personnalisées</CardTitle>
              <CardDescription>
                Suggestions de métiers et formations adaptées à votre profil et au marché de l'emploi actuel.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Calendar className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Planning intégré</CardTitle>
              <CardDescription>
                Planifiez vos séances avec votre consultant en toute simplicité et suivez votre progression.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <MessageSquare className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Messagerie sécurisée</CardTitle>
              <CardDescription>
                Communiquez facilement avec votre consultant tout au long de votre parcours.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <FileText className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Documents automatisés</CardTitle>
              <CardDescription>
                Génération automatique de votre document de synthèse et plan d'action personnalisé.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Users className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Conformité Qualiopi</CardTitle>
              <CardDescription>
                Plateforme conforme aux exigences Qualiopi pour garantir la qualité de votre accompagnement.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Process Section */}
      <section className="container py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Comment ça marche ?</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Un parcours en 3 phases pour construire votre projet professionnel
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-8">
          <Card>
            <CardHeader>
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-xl">
                  1
                </div>
                <div>
                  <CardTitle className="mb-2">Phase Préliminaire</CardTitle>
                  <CardDescription>
                    Entretien initial avec votre consultant pour définir vos objectifs et les modalités du bilan. Durée : 2-4 heures.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-xl">
                  2
                </div>
                <div>
                  <CardTitle className="mb-2">Phase d'Investigation</CardTitle>
                  <CardDescription>
                    Analyse approfondie de vos compétences, expériences et aspirations. L'IA vous aide à identifier vos forces et opportunités. Durée : 12-16 heures.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-xl">
                  3
                </div>
                <div>
                  <CardTitle className="mb-2">Phase de Conclusion</CardTitle>
                  <CardDescription>
                    Construction de votre plan d'action personnalisé et remise du document de synthèse. Durée : 4-6 heures.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-20 bg-primary/5">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Prêt à démarrer votre bilan ?</h2>
          <p className="text-muted-foreground mb-8">
            Rejoignez des milliers de professionnels qui ont clarifié leur projet grâce à BilanCompetence.AI
          </p>
          <Button size="lg" asChild>
            <a href={getLoginUrl()}>Commencer maintenant</a>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-background">
        <div className="container py-8 text-center text-sm text-muted-foreground">
          <p>© 2025 {APP_TITLE}. Tous droits réservés.</p>
          <p className="mt-2">Plateforme conforme RGPD et Qualiopi</p>
        </div>
      </footer>
    </div>
  );
}
