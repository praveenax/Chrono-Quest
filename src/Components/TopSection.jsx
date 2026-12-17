function TopSection({
  score,
  highScore,
  time,
  isTimedMode,
  onModeToggle,
  isGameActive,
}) {
  return (
    <header id="scoringArea">
      <div className="titleBlock">
        <span className="titleEyebrow">A game of dates and deduction</span>
        <div id="gameTitle">Chrono Quest!</div>
      </div>

      <div className="hudStats">
        <div id="score" className="hudPill" aria-live="polite">
          Score: {score}
        </div>
        {highScore > 0 && (
          <div
            id="highScore"
            className="hudPill"
            aria-label={`Best score: ${highScore}`}
          >
            Best: {highScore}
          </div>
        )}
        {isTimedMode && time !== null && (
          <div
            id="time"
            className="hudPill"
            aria-live="polite"
            aria-atomic="true"
            aria-label={`${time} seconds remaining`}
          >
            <i className="fa fa-clock" aria-hidden="true"></i>
            <span>{time}</span>
          </div>
        )}
        {!isGameActive && (
          <button
            type="button"
            className="modeToggleBtn"
            onClick={onModeToggle}
            aria-pressed={!isTimedMode}
            aria-label={`Switch to ${isTimedMode ? "relaxed" : "timed"} mode`}
          >
            {isTimedMode ? "⏸ Relaxed" : "⏱ Timed"}
          </button>
        )}
      </div>
    </header>
  );
}

export default TopSection;
