import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import HyperlocalPage from './pages/HyperlocalPage.jsx';
import RiskAssistantPage from './pages/RiskAssistantPage.jsx';
import DecisionSimulatorPage from './pages/DecisionSimulatorPage.jsx';
import ChatbotPage from './pages/ChatbotPage.jsx';
import HistoricalAnalyticsPage from './pages/HistoricalAnalyticsPage.jsx';
import ImpactPredictorPage from './pages/ImpactPredictor.jsx';
import AlertsPage from './pages/AlertsPage.jsx';
import AuthPage from './pages/AuthPage.jsx';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/hyperlocal" element={<HyperlocalPage />} />
              <Route path="/risk-assistant" element={<RiskAssistantPage />} />
              <Route path="/simulator" element={<DecisionSimulatorPage />} />
              <Route path="/chatbot" element={<ChatbotPage />} />
              <Route path="/historical" element={<HistoricalAnalyticsPage />} />
              <Route path="/alerts" element={<AlertsPage />} />
              <Route path="/impact-predictor" element={<ImpactPredictorPage />} />
              <Route path="/auth" element={<AuthPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}


