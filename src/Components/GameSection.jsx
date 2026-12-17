import { useEffect, useMemo, useState } from "react";
import cards from "../cards.json";
import TopSection from "./TopSection";
import CentralCard from "./CentralCard";
import Timeline from "./Timeline";
import useRoundScoring from "./hooks/useRoundScoring";
import useGameTimer from "./hooks/useGameTimer";
import useTimelineState from "./hooks/useTimelineState";
import { validateAndNormalizeCards } from "../utils/cardValidation";
import { getHighScore, saveHighScore } from "../utils/localStorage";

function GameSection({ gameover, setGameover }) {
  const [showHelp, setShowHelp] = useState(
    () => typeof window === "undefined" || window.innerWidth > 640,
  );
  const [isTimedMode, setIsTimedMode] = useState(true);
  const [highScore, setHighScore] = useState(() => getHighScore());

  const playableCards = useMemo(() => validateAndNormalizeCards(cards), []);
  const { score, currscore, endRound, beginRound, resetForRetry } =
    useRoundScoring(setGameover);
  const { timeLeft, startTimer, stopTimer } = useGameTimer(() =>
    endRound(tArr, stopTimer),
  );
  const {
    count,
    tArr,
    displayCard,
    startRound,
    insertCurrentCard,
    resetTimeline,
  } = useTimelineState(playableCards);

  const isGameActive = count > 0 && !gameover;

  useEffect(() => {
    if (gameover && score > highScore) {
      setHighScore(score);
      saveHighScore(score);
    }
  }, [gameover, score, highScore]);

  const startGame = () => {
    beginRound();
    startRound();
    if (isTimedMode) {
      startTimer(90);
    }
  };

  const onInsert = (gapIndex) => {
    if (!displayCard?.title || gameover) {
      return;
    }

    const { nextTimeline, complete } = insertCurrentCard(gapIndex);

    if (complete) {
      endRound(nextTimeline, stopTimer);
    }
  };

  const hideHelp = () => {
    setShowHelp((s) => !s);
  };

  return (
    <div id="gamesection" className="flex w_100">
      <TopSection
        score={score}
        highScore={highScore}
        time={timeLeft}
        isTimedMode={isTimedMode}
        onModeToggle={() => setIsTimedMode((m) => !m)}
        isGameActive={isGameActive}
      />

      <div className="gameStage">
        <aside
          id="rules"
          className={`rulesPanel${showHelp ? "" : " is-collapsed"}`}
        >
          <div id="ruleTitle">How to Play!</div>
          <button
            type="button"
            id="eyeBtn"
            className="iconBtn"
            onClick={hideHelp}
            aria-label={showHelp ? "Hide instructions" : "Show instructions"}
            aria-expanded={showHelp}
          >
            <i
              className={`fa ${showHelp ? "fa-eye-slash" : "fa-eye"}`}
              aria-hidden="true"
            ></i>
          </button>
          {showHelp && (
            <ol className="rulesList">
              <li>The first event anchors your timeline.</li>
              <li>Choose a gap to insert the current event before, between, or after placed events.</li>
              <li>Place all five events to complete the round.</li>
              <li>Earn points for every pair in chronological order.</li>
              <li>Dates are revealed when the round ends.</li>
            </ol>
          )}
        </aside>

        <div id="topRow" className="flex w_100">
          <div id="drawCards" className="w_100 box_center">
            {count === 0 && (
              <button
                type="button"
                className="start_card"
                onClick={startGame}
                aria-label="Start a new game"
              >
                Start Game!
              </button>
            )}

            {count !== 0 && (
              <div id="displayCard">
                <div className="cardoutline">
                  {displayCard && displayCard.title !== "" && (
                    <CentralCard
                      data={displayCard}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Timeline
        tArr={tArr}
        onInsert={onInsert}
        activeCard={displayCard}
        canInsert={isGameActive && Boolean(displayCard?.title)}
        isStatic={false}
      />
      {gameover && (
        <div
          className="gameoverModalCover"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modalTitle"
        >
          {currscore > 0 && (
            <div className="gameoverModal">
              <div id="modalTitle" className="modalHeading">
                End of Round!
              </div>
              <Timeline
                tArr={tArr}
                isStatic={true}
              />
              <div className="gameoverModalScore">
                Score {score}
                <div className="gameoverModalScoreHelp">
                  (+{currscore} this round)
                </div>
                {score > 0 && score >= highScore && (
                  <div className="newHighScore">🏆 New High Score!</div>
                )}
              </div>
              <button
                type="button"
                className="nextRound"
                onClick={() => {
                  setGameover(false);
                  startGame();
                }}
              >
                Next Round!
              </button>
            </div>
          )}

          {currscore === 0 && (
            <div className="gameoverModal">
              <div id="modalTitle" className="modalHeading">
                Game Over!
              </div>
              <Timeline
                tArr={tArr}
                isStatic={true}
              />
              <div className="gameoverModalScore">Final Score: {score}</div>
              <button
                type="button"
                className="nextRound"
                onClick={() => {
                  setGameover(false);
                  resetForRetry();
                  resetTimeline();
                  stopTimer();
                }}
              >
                Play Again!
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default GameSection;
