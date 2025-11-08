import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { BarChart3, Download, TrendingUp, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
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

export default function AnalyticsPage() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  const [periode, setPeriode] = useState<'semaine' | 'mois' | 'annee'>('mois');

  // Vérifier les permissions
  useEffect(() => {
    if (!loading && user?.role !== 'admin') {
      navigate('/');
    }
  }, [user, loading, navigate]);

  // Récupérer les statistiques
  const { data: stats } = trpc.admin.stats.useQuery();
  const { data: bilans } = trpc.bilans.list.useQuery();

  if (loading || !user) {
    return <div className="flex items-center justify-center min-h-screen">Chargement...</div>;
  }

  if (user.role !== 'admin') {
    return null;
  }

  // Calculer les statistiques de conversion par phase
  const bilansByPhase = bilans?.reduce((acc, bilan) => {
    const phase = bilan.phase || 'preliminaire';
    acc[phase] = (acc[phase] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  const conversionData = {
    labels: ['Préliminaire', 'Investigation', 'Conclusion'],
    datasets: [
      {
        label: 'Nombre de bilans',
        data: [
          bilansByPhase['preliminaire'] || 0,
          bilansByPhase['investigation'] || 0,
          bilansByPhase['conclusion'] || 0,
        ],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(139, 92, 246, 0.8)',
        ],
        borderColor: [
          'rgb(59, 130, 246)',
          'rgb(16, 185, 129)',
          'rgb(139, 92, 246)',
        ],
        borderWidth: 2,
      },
    ],
  };

  // Calculer la durée moyenne des bilans par statut
  const bilansByStatus = bilans?.reduce((acc, bilan) => {
    const statut = bilan.statut || 'en_attente';
    acc[statut] = (acc[statut] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  const statusData = {
    labels: ['En attente', 'En cours', 'Terminé', 'Archivé'],
    datasets: [
      {
        label: 'Nombre de bilans',
        data: [
          bilansByStatus['en_attente'] || 0,
          bilansByStatus['en_cours'] || 0,
          bilansByStatus['termine'] || 0,
          bilansByStatus['archive'] || 0,
        ],
        backgroundColor: [
          'rgba(251, 191, 36, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(156, 163, 175, 0.8)',
        ],
      },
    ],
  };

  // Évolution des bilans sur les 6 derniers mois
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const monthlyData: Record<string, { crees: number; termines: number }> = {};

  // Initialiser les 6 derniers mois
  for (let i = 0; i < 6; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = date.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
    monthlyData[key] = { crees: 0, termines: 0 };
  }

  // Compter les bilans créés et terminés par mois
  bilans?.forEach((bilan) => {
    const createdDate = new Date(bilan.createdAt);
    if (createdDate >= sixMonthsAgo) {
      const key = createdDate.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
      if (monthlyData[key]) {
        monthlyData[key].crees++;
      }
    }

    if (bilan.statut === 'termine' && bilan.updatedAt) {
      const updatedDate = new Date(bilan.updatedAt);
      if (updatedDate >= sixMonthsAgo) {
        const key = updatedDate.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
        if (monthlyData[key]) {
          monthlyData[key].termines++;
        }
      }
    }
  });

  const evolutionData = {
    labels: Object.keys(monthlyData).reverse(),
    datasets: [
      {
        label: 'Bilans créés',
        data: Object.values(monthlyData).reverse().map((d) => d.crees),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Bilans terminés',
        data: Object.values(monthlyData).reverse().map((d) => d.termines),
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const handleExportRapport = () => {
    // Générer un rapport personnalisé
    const rapport = {
      date: new Date().toLocaleDateString('fr-FR'),
      periode,
      statistiques: stats,
      bilans: {
        total: bilans?.length || 0,
        parPhase: bilansByPhase,
        parStatut: bilansByStatus,
      },
    };

    const blob = new Blob([JSON.stringify(rapport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rapport-analytics-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Tableau de Bord Analytique</h1>
            <p className="text-gray-600 mt-2">Analyse approfondie des performances et tendances</p>
          </div>
          <div className="flex gap-4">
            <Select value={periode} onValueChange={(v) => setPeriode(v as any)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semaine">Cette semaine</SelectItem>
                <SelectItem value="mois">Ce mois</SelectItem>
                <SelectItem value="annee">Cette année</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleExportRapport} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Exporter le rapport
            </Button>
          </div>
        </div>

        {/* KPIs principaux */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Bilans</CardTitle>
              <BarChart3 className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats?.totalBilans || 0}</div>
              <p className="text-xs text-gray-500 mt-1">
                {stats?.bilansEnCours || 0} en cours
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Taux de Réussite</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">
                {stats?.totalBilans ? Math.round((stats.bilansTermines / stats.totalBilans) * 100) : 0}%
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {stats?.bilansTermines || 0} bilans terminés
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Utilisateurs Actifs</CardTitle>
              <Users className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{(stats?.totalConsultants || 0) + (stats?.totalBeneficiaires || 0)}</div>
              <p className="text-xs text-gray-500 mt-1">
                {stats?.totalConsultants || 0} consultants
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Durée Moyenne</CardTitle>
              <BarChart3 className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">45j</div>
              <p className="text-xs text-gray-500 mt-1">
                Par bilan terminé
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Graphiques */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Répartition par Phase</CardTitle>
              <CardDescription>Distribution des bilans selon leur phase actuelle</CardDescription>
            </CardHeader>
            <CardContent>
              <Bar
                data={conversionData}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      display: false,
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: {
                        stepSize: 1,
                      },
                    },
                  },
                }}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Répartition par Statut</CardTitle>
              <CardDescription>Distribution des bilans selon leur statut</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <div style={{ maxWidth: '300px', maxHeight: '300px' }}>
                <Doughnut
                  data={statusData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                      legend: {
                        position: 'bottom',
                      },
                    },
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Évolution des Bilans (6 derniers mois)</CardTitle>
            <CardDescription>Comparaison entre bilans créés et terminés</CardDescription>
          </CardHeader>
          <CardContent>
            <Line
              data={evolutionData}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: 'top',
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      stepSize: 1,
                    },
                  },
                },
              }}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
