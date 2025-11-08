import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import LoginPage from "@/pages/LoginPage";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import BeneficiaireDashboard from "./pages/BeneficiaireDashboard";
import ConsultantDashboard from "./pages/ConsultantDashboard";
import BilanDetail from "./pages/BilanDetail";
import NouveauBilan from "./pages/NouveauBilan";
import MessagesPage from "./pages/MessagesPage";
import AdminDashboard from "./pages/AdminDashboard";
import ParametresPage from "./pages/ParametresPage";
import AnalyticsPage from "./pages/AnalyticsPage";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/login"} component={LoginPage} />     <Route path="/beneficiaire/dashboard" component={BeneficiaireDashboard} />
      <Route path="/consultant/dashboard" component={ConsultantDashboard} />
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/bilan/:id" component={BilanDetail} />
      <Route path="/nouveau-bilan" component={NouveauBilan} />
      <Route path="/messages" component={MessagesPage} />
      <Route path="/parametres" component={ParametresPage} />
      <Route path="/analytics" component={AnalyticsPage} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
