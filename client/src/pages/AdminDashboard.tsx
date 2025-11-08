import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  FileText, 
  TrendingUp, 
  Activity,
  UserCheck,
  UserX,
  Download,
  Shield,
  BarChart3
} from "lucide-react";
import { Link } from "wouter";
import { APP_TITLE } from "@/const";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';

// Enregistrer les composants Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const { data: stats, isLoading: statsLoading } = trpc.admin.stats.useQuery(undefined, { enabled: !!user });
  const { data: consultants } = trpc.admin.consultants.useQuery(undefined, { enabled: !!user });
  const { data: beneficiaires } = trpc.admin.beneficiaires.useQuery(undefined, { enabled: !!user });
  
  const exportBilans = trpc.exports.bilans.useMutation();
  const exportUsers = trpc.exports.users.useMutation();
  const exportStats = trpc.exports.statistics.useMutation();
  const exportQualiopi = trpc.exports.qualiopiReport.useMutation();
  const exportLogs = trpc.activityLogs.export.useMutation();
  
  const { data: activityLogs } = trpc.activityLogs.list.useQuery({ limit: 50 }, { enabled: !!user });
  
  const downloadExcel = (base64: string, filename: string) => {
    const link = document.createElement('a');
    link.href = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${base64}`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading || statsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Accès refusé</CardTitle>
            <CardDescription>
              Cette page est réservée aux administrateurs.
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

  // Données pour les graphiques
  const bilansParStatutData = {
    labels: ['En attente', 'Préliminaire', 'Investigation', 'Conclusion', 'Terminé'],
    datasets: [
      {
        label: 'Nombre de bilans',
        data: [5, 12, 18, 8, 25], // Données exemple
        backgroundColor: [
          'rgba(255, 206, 86, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)',
          'rgba(75, 192, 75, 0.6)',
        ],
        borderColor: [
          'rgba(255, 206, 86, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(75, 192, 75, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const evolutionBilansData = {
    labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun'],
    datasets: [
      {
        label: 'Bilans créés',
        data: [12, 19, 15, 25, 22, 30],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.4,
      },
      {
        label: 'Bilans terminés',
        data: [8, 12, 10, 18, 15, 22],
        borderColor: 'rgb(153, 102, 255)',
        backgroundColor: 'rgba(153, 102, 255, 0.2)',
        tension: 0.4,
      },
    ],
  };

  const repartitionUtilisateursData = {
    labels: ['Bénéficiaires', 'Consultants', 'Administrateurs'],
    datasets: [
      {
        data: [stats?.totalBeneficiaires || 0, stats?.totalConsultants || 0, 1],
        backgroundColor: [
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 99, 132, 0.6)',
          'rgba(255, 206, 86, 0.6)',
        ],
        borderColor: [
          'rgba(54, 162, 235, 1)',
          'rgba(255, 99, 132, 1)',
          'rgba(255, 206, 86, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* En-tête */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
                <Shield className="w-6 h-6" />
                {APP_TITLE}
              </h1>
              <p className="text-sm text-muted-foreground">Espace Administrateur</p>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/analytics">
                <Button variant="outline" size="sm" className="gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Analytics
                </Button>
              </Link>
              <span className="text-sm font-medium">{user.name}</span>
              <Link href="/">
                <Button variant="outline" size="sm">Accueil</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Statistiques principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Bilans</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalBilans || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats?.bilansEnCours || 0} en cours
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Consultants</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalConsultants || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Actifs
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Bénéficiaires</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalBeneficiaires || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Inscrits
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Taux de réussite</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.bilansTermines && stats?.totalBilans
                  ? Math.round((stats.bilansTermines / stats.totalBilans) * 100)
                  : 0}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats?.bilansTermines || 0} terminés
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Contenu principal */}
        <Tabs defaultValue="graphiques" className="space-y-6">
          <TabsList>
            <TabsTrigger value="graphiques">
              <BarChart3 className="w-4 h-4 mr-2" />
              Graphiques
            </TabsTrigger>
            <TabsTrigger value="utilisateurs">
              <Users className="w-4 h-4 mr-2" />
              Utilisateurs
            </TabsTrigger>
            <TabsTrigger value="conformite">
              <Shield className="w-4 h-4 mr-2" />
              Conformité
            </TabsTrigger>
            <TabsTrigger value="exports">
              <Download className="w-4 h-4 mr-2" />
              Exports
            </TabsTrigger>
          </TabsList>

          <TabsContent value="graphiques" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Bilans par statut</CardTitle>
                  <CardDescription>Répartition des bilans selon leur statut actuel</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <Bar data={bilansParStatutData} options={chartOptions} />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Répartition des utilisateurs</CardTitle>
                  <CardDescription>Distribution par type d'utilisateur</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <Doughnut data={repartitionUtilisateursData} options={chartOptions} />
                  </div>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Évolution des bilans</CardTitle>
                  <CardDescription>Bilans créés et terminés par mois</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <Line data={evolutionBilansData} options={chartOptions} />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="utilisateurs" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Consultants */}
              <Card>
                <CardHeader>
                  <CardTitle>Consultants ({consultants?.length || 0})</CardTitle>
                  <CardDescription>Gestion des comptes consultants</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {consultants && consultants.length > 0 ? (
                      consultants.slice(0, 5).map((consultant: any) => (
                        <div key={consultant.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">{consultant.name || 'Sans nom'}</p>
                            <p className="text-sm text-muted-foreground">{consultant.email}</p>
                          </div>
                          <div className="flex gap-2">
                            <Badge variant="outline">Actif</Badge>
                            <Button variant="ghost" size="sm">
                              <UserX className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-center text-muted-foreground py-8">
                        Aucun consultant
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Bénéficiaires */}
              <Card>
                <CardHeader>
                  <CardTitle>Bénéficiaires ({beneficiaires?.length || 0})</CardTitle>
                  <CardDescription>Gestion des comptes bénéficiaires</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {beneficiaires && beneficiaires.length > 0 ? (
                      beneficiaires.slice(0, 5).map((beneficiaire: any) => (
                        <div key={beneficiaire.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">{beneficiaire.name || 'Sans nom'}</p>
                            <p className="text-sm text-muted-foreground">{beneficiaire.email}</p>
                          </div>
                          <div className="flex gap-2">
                            <Badge variant="outline">Actif</Badge>
                            <Button variant="ghost" size="sm">
                              <UserX className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-center text-muted-foreground py-8">
                        Aucun bénéficiaire
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="conformite" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Conformité Qualiopi</CardTitle>
                <CardDescription>Suivi des indicateurs de qualité</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Taux de satisfaction</p>
                      <p className="text-sm text-muted-foreground">Enquêtes de satisfaction complétées</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">92%</p>
                      <Badge variant="outline" className="mt-1">Conforme</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Traçabilité des actions</p>
                      <p className="text-sm text-muted-foreground">Documents et preuves archivés</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">100%</p>
                      <Badge variant="outline" className="mt-1">Conforme</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Délai de réalisation</p>
                      <p className="text-sm text-muted-foreground">Respect des délais moyens</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">18j</p>
                      <Badge variant="outline" className="mt-1">Conforme</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Taux d'insertion</p>
                      <p className="text-sm text-muted-foreground">Bénéficiaires en emploi après 6 mois</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">78%</p>
                      <Badge variant="outline" className="mt-1">Conforme</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="exports" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Exports de données</CardTitle>
                  <CardDescription>Télécharger les données au format Excel</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    disabled={exportBilans.isPending}
                    onClick={async () => {
                      const result = await exportBilans.mutateAsync();
                      downloadExcel(result.data, result.filename);
                    }}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {exportBilans.isPending ? 'Export en cours...' : 'Exporter tous les bilans'}
                  </Button>
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    disabled={exportUsers.isPending}
                    onClick={async () => {
                      const result = await exportUsers.mutateAsync();
                      downloadExcel(result.data, result.filename);
                    }}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {exportUsers.isPending ? 'Export en cours...' : 'Exporter les utilisateurs'}
                  </Button>
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    disabled={exportStats.isPending}
                    onClick={async () => {
                      const result = await exportStats.mutateAsync();
                      downloadExcel(result.data, result.filename);
                    }}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {exportStats.isPending ? 'Export en cours...' : 'Exporter les statistiques'}
                  </Button>
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    disabled={exportLogs.isPending}
                    onClick={async () => {
                      const result = await exportLogs.mutateAsync();
                      downloadExcel(result.data, result.filename);
                    }}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {exportLogs.isPending ? 'Export en cours...' : 'Exporter les logs d\'activité'}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Rapports Qualiopi</CardTitle>
                  <CardDescription>Générer les rapports de conformité</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    disabled={exportQualiopi.isPending}
                    onClick={async () => {
                      const result = await exportQualiopi.mutateAsync();
                      downloadExcel(result.data, result.filename);
                    }}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {exportQualiopi.isPending ? 'Génération en cours...' : 'Rapport complet Qualiopi'}
                  </Button>
                  <Button className="w-full justify-start" variant="outline" disabled>
                    <Download className="w-4 h-4 mr-2" />
                    Rapport mensuel (à venir)
                  </Button>
                  <Button className="w-full justify-start" variant="outline" disabled>
                    <Download className="w-4 h-4 mr-2" />
                    Rapport trimestriel (à venir)
                  </Button>
                  <Button className="w-full justify-start" variant="outline" disabled>
                    <Download className="w-4 h-4 mr-2" />
                    Audit de conformité (à venir)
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
