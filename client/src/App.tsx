import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { ComparisonProvider } from "./contexts/ComparisonContext";
import { ComparisonBar } from "./components/ComparisonBar";
import Home from "./pages/Home";
import Properties from "./pages/Properties";
import PropertyDetail from "./pages/PropertyDetail";
import Favorites from "./pages/Favorites";
import NotificationPreferences from "./pages/NotificationPreferences";
import Admin from "./pages/Admin";
import PropertyMap from "./pages/PropertyMap";

import Compare from "./pages/Compare";
import AdminUsers from "./pages/admin/Users";
import AdminCities from "./pages/admin/Cities";
import AdminNeighborhoods from "./pages/admin/Neighborhoods";
import { WhatsAppFloatingButton } from "./components/WhatsAppFloatingButton";
import Profile from "./pages/Profile";
import About from "./pages/About";
import TeamStats from "./pages/TeamStats";
import TeamGoals from "./pages/TeamGoals";
import TeamChat from "./pages/TeamChat";
import PriceAlerts from "./pages/PriceAlerts";
import Register from "./pages/Register";
import { ScrollToTop } from "./components/ScrollToTop";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/properties" component={Properties} />
      <Route path="/properties/:id" component={PropertyDetail} />
      <Route path="/favorites" component={Favorites} />
      <Route path="/notification-preferences" component={NotificationPreferences} />
      <Route path="/profile" component={Profile} />
      <Route path="/about" component={About} />
      <Route path="/admin" component={Admin} />
      <Route path="/map" component={PropertyMap} />

      <Route path="/compare" component={Compare} />
      <Route path="/admin/users" component={AdminUsers} />
      <Route path="/admin/cities" component={AdminCities} />
      <Route path="/admin/neighborhoods" component={AdminNeighborhoods} />
      <Route path="/team-stats" component={TeamStats} />
      <Route path="/team-goals" component={TeamGoals} />
      <Route path="/team-chat" component={TeamChat} />
      <Route path="/price-alerts" component={PriceAlerts} />
      <Route path="/register" component={Register} />
      <Route path="/register/:code" component={Register} />
      <Route path="/404" component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable={true}>
        <ComparisonProvider>
          <TooltipProvider>
            <Toaster />
            <ScrollToTop />
            <Router />
            <ComparisonBar />
            <WhatsAppFloatingButton />
          </TooltipProvider>
        </ComparisonProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
