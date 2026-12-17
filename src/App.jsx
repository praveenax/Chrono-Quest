import { useState } from "react";
import "./App.css";
import GameSection from "./Components/GameSection";
import PreviewSection from "./Components/PreviewSection";

function App() {
  const [gameover, setGameover] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  return (
    <div className="App flex appRoot">
      <header className="appModeBar">
        <div className="appBrand">
          <span className="brandMark" aria-hidden="true">
            CQ
          </span>
          <span className="brandText">Chrono Quest</span>
        </div>
        <button
          type="button"
          className="previewToggle"
          onClick={() => setShowPreview((prev) => !prev)}
          aria-pressed={showPreview}
        >
          {showPreview ? "Back To Game" : "Open Preview Section"}
        </button>
      </header>

      {showPreview ? (
        <PreviewSection />
      ) : (
        <GameSection gameover={gameover} setGameover={setGameover} />
      )}
    </div>
  );
}

export default App;
