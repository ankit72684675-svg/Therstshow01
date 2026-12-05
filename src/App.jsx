import { useCallback, useState } from "react";
import LoadingScreen from "./components/LoadingScreen";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import StatsSection from "./components/StatsSection";
import Episodes from "./components/Episodes";
import Globe from "./components/Globe";
import About from "./components/About";
import Thoughts from "./components/Thoughts";

function App() {
  const [loading, setLoading] = useState(true);
  const handleComplete = useCallback(() => setLoading(false), []);

  return (
    <>
      {loading && <LoadingScreen onComplete={handleComplete} />}
      {!loading && (
        <>
          <Navbar />
          <main style={{ background: "#0c0c0c" }}>
            <HeroSection />
            <StatsSection />
            <Episodes />
            <Globe />
            <About />
            <Thoughts />
          </main>
        </>
      )}
    </>
  );
}

export default App;