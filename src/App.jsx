import { useRef, useState } from "react";
import "./App.css";
import GameSection from "./Components/GameSection";
import PreviewSection from "./Components/PreviewSection";

function App() {
  const [gameover, setGameover] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const audioRef = useRef(null);
  const musicStarted = useRef(false);
  const [playing, setPlaying] = useState(false);
  const tracks = ["bgm1.mp3", "bgm2.mp3"];

  function playMusic() {
    const audio = audioRef.current;
    audio.volume = 0.3;
    musicStarted.current = true;
    audio.play()?.catch(() => setPlaying(!audio.paused));
  }

  function switchView() {
    if (showPreview && !musicStarted.current) playMusic();
    setShowPreview((prev) => !prev);
  }

  return (
    <div className="App flex appRoot">
      <audio
        ref={audioRef}
        src={import.meta.env.BASE_URL + tracks[0]}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={({ currentTarget }) => {
          const next = currentTarget.src.endsWith(tracks[0])
            ? tracks[1]
            : tracks[0];
          currentTarget.src = import.meta.env.BASE_URL + next;
          playMusic();
        }}
      />
      <header className="appModeBar">
        <div className="appBrand">
          <span className="brandMark" aria-hidden="true">
            CQ
          </span>
          <span className="brandText">Chrono Quest</span>
        </div>
        <button
          type="button"
          className="previewToggle musicToggle"
          aria-label="Background music"
          aria-pressed={playing}
          onClick={() => (playing ? audioRef.current.pause() : playMusic())}
        >
          Music {playing ? "on" : "off"}
        </button>
        {/* <button
          type="button"
          className="previewToggle"
          onClick={switchView}
          aria-pressed={showPreview}
        >
          {showPreview ? "Back To Game" : "Open Preview Section"}
        </button> */}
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
