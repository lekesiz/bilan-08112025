import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function NouveauBilan() {
  const [, setLocation] = useLocation();
  const { data: consultants } = trpc.consultants.list.useQuery();
  const [selectedConsultant, setSelectedConsultant] = useState<number | undefined>();

  const createBilan = trpc.bilans.create.useMutation({
    onSuccess: (data) => {
      toast.success("Bilan créé avec succès !");
      setLocation(`/bilan/${data.bilanId}`);
    },
    onError: () => {
      toast.error("Erreur lors de la création du bilan");
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    createBilan.mutate({
      titre: formData.get('titre') as string,
      objectifs: formData.get('objectifs') as string,
      consultantId: selectedConsultant,
    });
  };

  return (
    <DashboardLayout>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Créer un nouveau bilan</h1>
          <p className="text-muted-foreground">
            Commencez votre parcours de bilan de compétences
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informations du bilan</CardTitle>
            <CardDescription>
              Donnez un titre à votre bilan et décrivez vos objectifs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="titre">Titre du bilan *</Label>
                <Input
                  id="titre"
                  name="titre"
                  placeholder="Ex: Reconversion vers le développement web"
                  required
                />
              </div>

              <div>
                <Label htmlFor="objectifs">Vos objectifs</Label>
                <Textarea
                  id="objectifs"
                  name="objectifs"
                  rows={5}
                  placeholder="Décrivez ce que vous souhaitez accomplir avec ce bilan de compétences..."
                />
                <p className="text-sm text-muted-foreground mt-2">
                  Exemples : clarifier mon projet professionnel, valider une reconversion, identifier mes compétences transférables...
                </p>
              </div>

              {consultants && consultants.length > 0 && (
                <div>
                  <Label htmlFor="consultant">Choisir un consultant (optionnel)</Label>
                  <select
                    id="consultant"
                    className="w-full border rounded-md p-2 mt-1"
                    value={selectedConsultant || ''}
                    onChange={(e) => setSelectedConsultant(e.target.value ? parseInt(e.target.value) : undefined)}
                  >
                    <option value="">Choisir plus tard</option>
                    {consultants.map((consultant) => (
                      <option key={consultant.id} value={consultant.id}>
                        {consultant.name} {consultant.specialization && `- ${consultant.specialization}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex gap-4">
                <Button type="submit" disabled={createBilan.isPending}>
                  {createBilan.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Créer le bilan
                </Button>
                <Button type="button" variant="outline" onClick={() => setLocation('/beneficiaire/dashboard')}>
                  Annuler
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Comment ça marche ?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold flex-shrink-0">
                1
              </div>
              <div>
                <h3 className="font-semibold">Phase Préliminaire (2-4h)</h3>
                <p className="text-sm text-muted-foreground">
                  Entretien initial pour définir vos objectifs et les modalités du bilan
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold flex-shrink-0">
                2
              </div>
              <div>
                <h3 className="font-semibold">Phase d'Investigation (12-16h)</h3>
                <p className="text-sm text-muted-foreground">
                  Analyse de vos compétences, expériences et aspirations avec l'aide de l'IA
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold flex-shrink-0">
                3
              </div>
              <div>
                <h3 className="font-semibold">Phase de Conclusion (4-6h)</h3>
                <p className="text-sm text-muted-foreground">
                  Construction de votre plan d'action et remise du document de synthèse
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
