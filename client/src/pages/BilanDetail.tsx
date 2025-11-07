import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Brain, Calendar, FileText, Loader2, MessageSquare, Plus, Sparkles, TrendingUp } from "lucide-react";
import { useState } from "react";
import { useParams } from "wouter";
import { toast } from "sonner";

export default function BilanDetail() {
  const { id } = useParams<{ id: string }>();
  const bilanId = parseInt(id || "0");
  const utils = trpc.useUtils();

  const { data: bilan, isLoading: bilanLoading } = trpc.bilans.getById.useQuery({ id: bilanId });
  const { data: competences } = trpc.competences.list.useQuery({ bilanId });
  const { data: experiences } = trpc.experiences.list.useQuery({ bilanId });
  const { data: recommandations } = trpc.recommandations.list.useQuery({ bilanId });
  const { data: seances } = trpc.seances.list.useQuery({ bilanId });
  const { data: documents } = trpc.documents.list.useQuery({ bilanId });

  const [showAddExperience, setShowAddExperience] = useState(false);
  const [showAddCompetence, setShowAddCompetence] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const createExperience = trpc.experiences.create.useMutation({
    onSuccess: () => {
      utils.experiences.list.invalidate({ bilanId });
      setShowAddExperience(false);
      toast.success("Expérience ajoutée");
    },
  });

  const createCompetence = trpc.competences.create.useMutation({
    onSuccess: () => {
      utils.competences.list.invalidate({ bilanId });
      setShowAddCompetence(false);
      toast.success("Compétence ajoutée");
    },
  });

  const analyserCompetences = trpc.competences.analyserAvecIA.useMutation({
    onSuccess: () => {
      utils.competences.list.invalidate({ bilanId });
      setIsAnalyzing(false);
      toast.success("Analyse IA terminée !");
    },
    onError: () => {
      setIsAnalyzing(false);
      toast.error("Erreur lors de l'analyse");
    },
  });

  const genererMetiers = trpc.recommandations.genererMetiers.useMutation({
    onSuccess: () => {
      utils.recommandations.list.invalidate({ bilanId });
      toast.success("Recommandations générées !");
    },
  });

  const genererSynthese = trpc.documents.genererSynthese.useMutation({
    onSuccess: () => {
      utils.documents.list.invalidate({ bilanId });
      toast.success("Document de synthèse généré !");
    },
  });

  const handleAnalyseIA = () => {
    if (!experiences || experiences.length === 0) {
      toast.error("Ajoutez d'abord vos expériences professionnelles");
      return;
    }
    
    setIsAnalyzing(true);
    analyserCompetences.mutate({
      bilanId,
      experiences: experiences.map(e => ({
        poste: e.poste,
        entreprise: e.entreprise || undefined,
        description: e.description || undefined,
      })),
      competencesDeclarees: competences?.map(c => ({
        nom: c.nom,
        niveau: c.niveau || undefined,
      })) || [],
      objectifs: bilan?.objectifs || undefined,
    });
  };

  const handleGenererRecommandations = () => {
    if (!competences || competences.length === 0) {
      toast.error("Analysez d'abord vos compétences");
      return;
    }

    genererMetiers.mutate({
      bilanId,
      competences: competences.map(c => ({
        nom: c.nom,
        niveau: c.niveau || 'intermediaire',
        categorie: c.categorie,
      })),
      experiences: experiences?.map(e => ({
        poste: e.poste,
        duree: e.dateFin ? `${e.dateDebut} - ${e.dateFin}` : undefined,
      })) || [],
      aspirations: bilan?.objectifs || undefined,
    });
  };

  if (bilanLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!bilan) {
    return (
      <DashboardLayout>
        <div className="p-6">
          <Card>
            <CardHeader>
              <CardTitle>Bilan non trouvé</CardTitle>
              <CardDescription>Ce bilan n'existe pas ou vous n'y avez pas accès.</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* En-tête */}
        <div>
          <h1 className="text-3xl font-bold">{bilan.titre}</h1>
          <p className="text-muted-foreground">
            Phase {bilan.phase} • {bilan.statut.replace('_', ' ')}
          </p>
        </div>

        {/* Progression */}
        <Card>
          <CardHeader>
            <CardTitle>Progression</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Avancement global</span>
                <span className="font-medium">{bilan.progression}%</span>
              </div>
              <Progress value={bilan.progression || 0} />
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Heures réalisées</p>
                <p className="font-medium">{bilan.heuresRealisees} / {bilan.heuresPrevues}h</p>
              </div>
              <div>
                <p className="text-muted-foreground">Phase actuelle</p>
                <p className="font-medium capitalize">{bilan.phase}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contenu principal */}
        <Tabs defaultValue="experiences" className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="experiences">Expériences</TabsTrigger>
            <TabsTrigger value="competences">Compétences</TabsTrigger>
            <TabsTrigger value="recommandations">Recommandations</TabsTrigger>
            <TabsTrigger value="seances">Séances</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
          </TabsList>

          {/* Expériences */}
          <TabsContent value="experiences" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Mes expériences professionnelles</h2>
              <Dialog open={showAddExperience} onOpenChange={setShowAddExperience}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Ajouter
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    createExperience.mutate({
                      bilanId,
                      poste: formData.get('poste') as string,
                      entreprise: formData.get('entreprise') as string,
                      dateDebut: formData.get('dateDebut') as string,
                      dateFin: formData.get('dateFin') as string,
                      description: formData.get('description') as string,
                    });
                  }}>
                    <DialogHeader>
                      <DialogTitle>Ajouter une expérience</DialogTitle>
                      <DialogDescription>
                        Décrivez votre expérience professionnelle
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div>
                        <Label htmlFor="poste">Poste *</Label>
                        <Input id="poste" name="poste" required />
                      </div>
                      <div>
                        <Label htmlFor="entreprise">Entreprise</Label>
                        <Input id="entreprise" name="entreprise" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="dateDebut">Date début</Label>
                          <Input id="dateDebut" name="dateDebut" placeholder="Ex: 2020" />
                        </div>
                        <div>
                          <Label htmlFor="dateFin">Date fin</Label>
                          <Input id="dateFin" name="dateFin" placeholder="Ex: 2023" />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="description">Description</Label>
                        <Textarea id="description" name="description" rows={4} />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="submit" disabled={createExperience.isPending}>
                        {createExperience.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Ajouter
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {experiences && experiences.length > 0 ? (
              <div className="grid gap-4">
                {experiences.map((exp) => (
                  <Card key={exp.id}>
                    <CardHeader>
                      <CardTitle>{exp.poste}</CardTitle>
                      <CardDescription>
                        {exp.entreprise} • {exp.dateDebut} {exp.dateFin && `- ${exp.dateFin}`}
                      </CardDescription>
                    </CardHeader>
                    {exp.description && (
                      <CardContent>
                        <p className="text-sm">{exp.description}</p>
                      </CardContent>
                    )}
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  Aucune expérience ajoutée. Commencez par ajouter vos expériences professionnelles.
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Compétences */}
          <TabsContent value="competences" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Mes compétences</h2>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleAnalyseIA} disabled={isAnalyzing}>
                  {isAnalyzing ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Brain className="mr-2 h-4 w-4" />
                  )}
                  Analyser avec l'IA
                </Button>
                <Dialog open={showAddCompetence} onOpenChange={setShowAddCompetence}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Ajouter
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <form onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      createCompetence.mutate({
                        bilanId,
                        nom: formData.get('nom') as string,
                        categorie: formData.get('categorie') as any,
                        niveau: formData.get('niveau') as any,
                        description: formData.get('description') as string,
                      });
                    }}>
                      <DialogHeader>
                        <DialogTitle>Ajouter une compétence</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div>
                          <Label htmlFor="nom">Nom de la compétence *</Label>
                          <Input id="nom" name="nom" required />
                        </div>
                        <div>
                          <Label htmlFor="categorie">Catégorie *</Label>
                          <select id="categorie" name="categorie" required className="w-full border rounded-md p-2">
                            <option value="technique">Technique</option>
                            <option value="transversale">Transversale</option>
                            <option value="comportementale">Comportementale</option>
                            <option value="linguistique">Linguistique</option>
                          </select>
                        </div>
                        <div>
                          <Label htmlFor="niveau">Niveau</Label>
                          <select id="niveau" name="niveau" className="w-full border rounded-md p-2">
                            <option value="debutant">Débutant</option>
                            <option value="intermediaire">Intermédiaire</option>
                            <option value="avance">Avancé</option>
                            <option value="expert">Expert</option>
                          </select>
                        </div>
                        <div>
                          <Label htmlFor="description">Description</Label>
                          <Textarea id="description" name="description" rows={3} />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={createCompetence.isPending}>
                          Ajouter
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {competences && competences.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4">
                {competences.map((comp) => (
                  <Card key={comp.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{comp.nom}</CardTitle>
                          <CardDescription>
                            {comp.categorie} • Niveau: {comp.niveau || 'Non précisé'}
                          </CardDescription>
                        </div>
                        {comp.source === 'ia' && (
                          <Sparkles className="h-5 w-5 text-primary" />
                        )}
                      </div>
                    </CardHeader>
                    {comp.description && (
                      <CardContent>
                        <p className="text-sm text-muted-foreground">{comp.description}</p>
                      </CardContent>
                    )}
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  Aucune compétence identifiée. Utilisez l'analyse IA ou ajoutez-les manuellement.
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Recommandations */}
          <TabsContent value="recommandations" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Recommandations IA</h2>
              <Button onClick={handleGenererRecommandations} disabled={genererMetiers.isPending}>
                {genererMetiers.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                Générer des recommandations
              </Button>
            </div>

            {recommandations && recommandations.length > 0 ? (
              <div className="space-y-4">
                {recommandations.filter(r => r.type === 'metier').length > 0 && (
                  <div>
                    <h3 className="text-xl font-semibold mb-3">Métiers recommandés</h3>
                    <div className="grid gap-4">
                      {recommandations.filter(r => r.type === 'metier').map((rec) => (
                        <Card key={rec.id}>
                          <CardHeader>
                            <div className="flex justify-between items-start">
                              <div>
                                <CardTitle>{rec.titre}</CardTitle>
                                <CardDescription>{rec.description}</CardDescription>
                              </div>
                              {rec.scoreCompatibilite && (
                                <div className="text-right">
                                  <div className="text-2xl font-bold text-primary">{rec.scoreCompatibilite}%</div>
                                  <div className="text-xs text-muted-foreground">Compatibilité</div>
                                </div>
                              )}
                            </div>
                          </CardHeader>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {recommandations.filter(r => r.type === 'formation').length > 0 && (
                  <div>
                    <h3 className="text-xl font-semibold mb-3">Formations recommandées</h3>
                    <div className="grid gap-4">
                      {recommandations.filter(r => r.type === 'formation').map((rec) => (
                        <Card key={rec.id}>
                          <CardHeader>
                            <CardTitle>{rec.titre}</CardTitle>
                            <CardDescription>{rec.description}</CardDescription>
                          </CardHeader>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  Aucune recommandation générée. Cliquez sur le bouton pour obtenir des suggestions de métiers et formations.
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Séances */}
          <TabsContent value="seances" className="space-y-4">
            <h2 className="text-2xl font-bold">Mes séances</h2>
            {seances && seances.length > 0 ? (
              <div className="grid gap-4">
                {seances.map((seance) => (
                  <Card key={seance.id}>
                    <CardHeader>
                      <CardTitle>{seance.titre}</CardTitle>
                      <CardDescription>
                        {new Date(seance.dateHeure).toLocaleString('fr-FR')} • {seance.duree} minutes
                      </CardDescription>
                    </CardHeader>
                    {seance.notes && (
                      <CardContent>
                        <p className="text-sm">{seance.notes}</p>
                      </CardContent>
                    )}
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  Aucune séance planifiée pour le moment.
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Documents */}
          <TabsContent value="documents" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Mes documents</h2>
              <Button onClick={() => genererSynthese.mutate({ bilanId })} disabled={genererSynthese.isPending}>
                {genererSynthese.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <FileText className="mr-2 h-4 w-4" />
                )}
                Générer la synthèse
              </Button>
            </div>

            {documents && documents.length > 0 ? (
              <div className="grid gap-4">
                {documents.map((doc) => (
                  <Card key={doc.id}>
                    <CardHeader>
                      <CardTitle>{doc.titre}</CardTitle>
                      <CardDescription>
                        {doc.type.replace('_', ' ')} • {new Date(doc.createdAt).toLocaleDateString('fr-FR')}
                      </CardDescription>
                    </CardHeader>
                    {doc.contenu && (
                      <CardContent>
                        <div className="prose prose-sm max-w-none">
                          <pre className="whitespace-pre-wrap text-sm">{doc.contenu.substring(0, 300)}...</pre>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  Aucun document généré. Cliquez sur le bouton pour générer votre document de synthèse.
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
