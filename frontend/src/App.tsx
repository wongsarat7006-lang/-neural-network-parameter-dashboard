import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppProvider } from "./api/AppContext";
import Sidebar from "./components/Sidebar";
import DashboardPage from "./pages/DashboardPage";
import DatasetPage from "./pages/DatasetPage";
import ModelConfigPage from "./pages/ModelConfigPage";
import ExperimentsPage from "./pages/ExperimentsPage";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="flex flex-col md:flex-row min-h-screen">
          <Sidebar />
          <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/dataset" element={<DatasetPage />} />
              <Route path="/model" element={<ModelConfigPage />} />
              <Route path="/experiments" element={<ExperimentsPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
