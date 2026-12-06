import { useState } from "react";
import About from "./About";
import HomePage from "./HomePage";
import SimulationPage from "./SimulationPage";
import type { AppScreen, CityId, HypothesisId } from "./data";

export default function App() {
  const [screen, setScreen] = useState<AppScreen>("home");
  const [hypothesisId, setHypothesisId] = useState<HypothesisId>("vacina");
  const [cityId, setCityId] = useState<CityId>("jaguaruana");
  const [hypText, setHypText] = useState("");

  const handleStart = (hId: HypothesisId, cId: CityId, text: string) => {
    setHypothesisId(hId); setCityId(cId); setHypText(text); setScreen("result");
  };
  const navigate = (s: AppScreen) => setScreen(s);

  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }}>
      {screen === "home"   && <HomePage onStart={handleStart} onNavigate={navigate} />}
      {screen === "result" && <SimulationPage hypothesisId={hypothesisId} cityId={cityId} hypothesisText={hypText} onBack={() => setScreen("home")} onAbout={() => setScreen("sobre")} />}
      {screen === "sobre"  && <About onNavigate={() => navigate("home")} />}
    </div>
  );
}