import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { Calendar, FileText, MessageSquare, Plus, TrendingUp } from "lucide-react";
import { Link } from "wouter";

export default function BeneficiaireDashboard() {
  const { data: bilans, isLoading: bilansLoading } = trpc.bilans.list.useQuery();
  const { data: unreadMessages } = trpc.messages.unreadCount.useQuery();

  const bilanActif = bilans?.find(b => b.statut !== 'termine' && b.statut !== 'archive');

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Tableau de bord</h1>
          <p className="text-muted-foreground">Bienvenue sur votre espace bénéficiaire</p>
        </div>

        {/* Bilan actif */}
        {bilanActif ? (
          <Card>
            <CardHeader>
              <CardTitle>Mon bilan en cours</CardTitle>
              <CardDescription>{bilanActif.titre}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Progression</span>
                  <span className="font-medium">{bilanActif.progression}%</span>
                </div>
                <Progress value={bilanActif.progression || 0} />
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Phase</p>
                  <p className="font-medium capitalize">{bilanActif.phase}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Statut</p>
                  <p className="font-medium capitalize">{bilanActif.statut.replace('_', ' ')}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Heures réalisées</p>
                  <p className="font-medium">{bilanActif.heuresRealisees} / {bilanActif.heuresPrevues}h</p>
                </div>
              </div>

              <Button asChild className="w-full">
                <Link href={`/bilan/${bilanActif.id}`}>Accéder à mon bilan</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Commencer un bilan de compétences</CardTitle>
              <CardDescription>
                Vous n'avez pas encore de bilan en cours. Créez-en un pour démarrer votre parcours.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href="/nouveau-bilan">
                  <Plus className="mr-2 h-4 w-4" />
                  Créer un bilan
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Actions rapides */}
        <div className="grid md:grid-cols-3 gap-4">
          <Link href="/competences">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <TrendingUp className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Mes compétences</CardTitle>
                <CardDescription>
                  Consultez et gérez vos compétences identifiées
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link href="/seances">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <Calendar className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Séances</CardTitle>
                <CardDescription>
                  Planifiez vos rendez-vous avec votre consultant
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link href="/messages">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <MessageSquare className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Messages</CardTitle>
                <CardDescription>
                  {unreadMessages ? `${unreadMessages} nouveau(x) message(s)` : 'Aucun nouveau message'}
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>

        {/* Prochaines étapes */}
        {bilanActif && (
          <Card>
            <CardHeader>
              <CardTitle>Prochaines étapes</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {bilanActif.phase === 'preliminaire' && (
                  <>
                    <li className="flex items-start gap-3">
                      <div className="h-2 w-2 rounded-full bg-primary mt-2" />
                      <div>
                        <p className="font-medium">Compléter votre profil</p>
                        <p className="text-sm text-muted-foreground">Ajoutez vos expériences professionnelles</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="h-2 w-2 rounded-full bg-primary mt-2" />
                      <div>
                        <p className="font-medium">Planifier l'entretien préliminaire</p>
                        <p className="text-sm text-muted-foreground">Prenez rendez-vous avec votre consultant</p>
                      </div>
                    </li>
                  </>
                )}
                {bilanActif.phase === 'investigation' && (
                  <>
                    <li className="flex items-start gap-3">
                      <div className="h-2 w-2 rounded-full bg-primary mt-2" />
                      <div>
                        <p className="font-medium">Auto-évaluation des compétences</p>
                        <p className="text-sm text-muted-foreground">Identifiez vos compétences clés</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="h-2 w-2 rounded-full bg-primary mt-2" />
                      <div>
                        <p className="font-medium">Séances d'investigation</p>
                        <p className="text-sm text-muted-foreground">Travaillez avec votre consultant</p>
                      </div>
                    </li>
                  </>
                )}
                {bilanActif.phase === 'conclusion' && (
                  <>
                    <li className="flex items-start gap-3">
                      <div className="h-2 w-2 rounded-full bg-primary mt-2" />
                      <div>
                        <p className="font-medium">Valider votre projet professionnel</p>
                        <p className="text-sm text-muted-foreground">Finalisez votre choix de métier</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="h-2 w-2 rounded-full bg-primary mt-2" />
                      <div>
                        <p className="font-medium">Recevoir votre document de synthèse</p>
                        <p className="text-sm text-muted-foreground">Obtenez votre plan d'action</p>
                      </div>
                    </li>
                  </>
                )}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
