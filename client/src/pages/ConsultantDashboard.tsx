import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, 
  Users, 
  FileText, 
  TrendingUp, 
  Clock, 
  CheckCircle2,
  AlertCircle,
  Plus,
  Eye
} from "lucide-react";
import { Link } from "wouter";
import { APP_TITLE } from "@/const";

export default function ConsultantDashboard() {
  const { user, loading } = useAuth();
  const { data: bilans, isLoading: bilansLoading } = trpc.bilans.list.useQuery(
    undefined,
    { enabled: !!user }
  );
  const { data: seances } = trpc.seances.list.useQuery(
    { bilanId: 0 }, // On récupérera toutes les séances du consultant
    { enabled: false } // Désactivé pour l'instant
  );

  if (loading || bilansLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!user || (user.role !== "consultant" && user.role !== "admin")) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Accès refusé</CardTitle>
            <CardDescription>
              Cette page est réservée aux consultants.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/">
              <Button className="w-full">Retour à l'accueil</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const bilansEnCours = bilans?.filter((b: any) => 
    ['preliminaire', 'investigation', 'conclusion'].includes(b.statut)
  ) || [];
  
  const bilansTermines = bilans?.filter((b: any) => b.statut === 'termine') || [];
  
  const seancesAVenir = seances?.filter((s: any) => 
    new Date(s.dateHeure) > new Date() && s.statut !== 'annulee'
  ) || [];

  const heuresRealisees = bilans?.reduce((total: number, bilan: any) => 
    total + (bilan.heuresRealisees || 0), 0
  ) || 0;

  const getStatutBadge = (statut: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline", label: string }> = {
      'en_attente': { variant: 'secondary', label: 'En attente' },
      'preliminaire': { variant: 'default', label: 'Préliminaire' },
      'investigation': { variant: 'default', label: 'Investigation' },
      'conclusion': { variant: 'default', label: 'Conclusion' },
      'termine': { variant: 'outline', label: 'Terminé' },
      'archive': { variant: 'secondary', label: 'Archivé' },
    };
    const config = variants[statut] || { variant: 'secondary' as const, label: statut };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* En-tête */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-primary">{APP_TITLE}</h1>
              <p className="text-sm text-muted-foreground">Espace Consultant</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">{user.name}</span>
              <Link href="/">
                <Button variant="outline" size="sm">Accueil</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Bilans en cours</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{bilansEnCours.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {bilansTermines.length} terminés
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Séances à venir</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{seancesAVenir.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Prochaines 30 jours
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Bénéficiaires</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {new Set(bilans?.map((b: any) => b.beneficiaireId)).size}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Actifs
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Heures réalisées</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{heuresRealisees}h</div>
              <p className="text-xs text-muted-foreground mt-1">
                Total cumulé
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Contenu principal */}
        <Tabs defaultValue="bilans" className="space-y-6">
          <TabsList>
            <TabsTrigger value="bilans">Mes bilans</TabsTrigger>
            <TabsTrigger value="seances">Séances</TabsTrigger>
            <TabsTrigger value="outils">Outils IA</TabsTrigger>
          </TabsList>

          <TabsContent value="bilans" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Bilans en cours</h2>
              <Link href="/nouveau-bilan">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Nouveau bilan
                </Button>
              </Link>
            </div>

            {bilansEnCours.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Aucun bilan en cours</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {bilansEnCours.map((bilan) => (
                  <Card key={bilan.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg">{bilan.titre}</CardTitle>
                          <CardDescription className="mt-1">
                            Bénéficiaire ID: {bilan.beneficiaireId}
                          </CardDescription>
                        </div>
                        {getStatutBadge(bilan.statut)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-muted-foreground" />
                            <span>Progression: {bilan.progression}%</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span>
                              {bilan.heuresRealisees}h / {bilan.heuresPrevues}h
                            </span>
                          </div>
                          {bilan.dateDebut && (
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-muted-foreground" />
                              <span>
                                Début: {new Date(bilan.dateDebut).toLocaleDateString("fr-FR")}
                              </span>
                            </div>
                          )}
                        </div>
                        <Link href={`/bilans/${bilan.id}`}>
                          <Button variant="outline">
                            <Eye className="w-4 h-4 mr-2" />
                            Voir le détail
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="seances" className="space-y-4">
            <h2 className="text-xl font-semibold">Séances à venir</h2>
            
            {seancesAVenir.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Aucune séance planifiée</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {seancesAVenir.map((seance) => (
                  <Card key={seance.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">{seance.titre}</CardTitle>
                          <CardDescription className="mt-1">
                            {new Date(seance.dateHeure).toLocaleString("fr-FR", {
                              dateStyle: "full",
                              timeStyle: "short",
                            })}
                          </CardDescription>
                        </div>
                        <Badge>{seance.type.replace(/_/g, " ")}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-muted-foreground">
                          Durée: {seance.duree} minutes
                        </div>
                        <Link href={`/bilans/${seance.bilanId}`}>
                          <Button variant="outline" size="sm">
                            Voir le bilan
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="outils" className="space-y-4">
            <h2 className="text-xl font-semibold">Outils d'analyse IA</h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Analyse de compétences
                  </CardTitle>
                  <CardDescription>
                    Extrayez et analysez automatiquement les compétences à partir de CV et expériences professionnelles
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Utilisez l'IA Google Gemini pour identifier les compétences transférables et évaluer le niveau de maîtrise.
                  </p>
                  <Button variant="outline" className="w-full">
                    Accéder à l'outil
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    Génération de documents
                  </CardTitle>
                  <CardDescription>
                    Créez automatiquement des synthèses et plans d'action personnalisés
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Générez des documents professionnels au format PDF avec mise en page soignée.
                  </p>
                  <Button variant="outline" className="w-full">
                    Accéder à l'outil
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Recommandations de métiers
                  </CardTitle>
                  <CardDescription>
                    Obtenez des suggestions de métiers basées sur le profil du bénéficiaire
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    L'IA analyse les compétences et propose des métiers compatibles avec scoring de pertinence.
                  </p>
                  <Button variant="outline" className="w-full">
                    Accéder à l'outil
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-primary" />
                    Analyse des écarts
                  </CardTitle>
                  <CardDescription>
                    Identifiez les écarts de compétences et proposez des formations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Comparez le profil actuel avec les métiers cibles et suggérez des parcours de formation.
                  </p>
                  <Button variant="outline" className="w-full">
                    Accéder à l'outil
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
