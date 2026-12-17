import { useEffect, useMemo, useRef, useState } from "react";
import cards from "../cards.json";
import TopSection from "./TopSection";
import CentralCard from "./CentralCard";
import Timeline from "./Timeline";
import RoundReview from "./RoundReview";
import useRoundScoring, { POINTS_PER_STEP } from "./hooks/useRoundScoring";
import useGameTimer from "./hooks/useGameTimer";
import useTimelineState, { TIMELINE_SLOTS } from "./hooks/useTimelineState";
import { validateAndNormalizeCards } from "../utils/cardValidation";
import { getHighScore, saveHighScore } from "../utils/localStorage";

const isPlacementCorrect = (timeline, position) => {
  const card = timeline[position];
  if (!card?.time) {
    return false;
  }

  const year = Number(card.time.year);
  if (!Number.isFinite(year)) {
    return false;
  }

  const previousCard = timeline[position - 1];
  const nextCard = timeline[position + 1];
  const previousOk =
    !previousCard?.time || Number(previousCard.time.year) <= year;
  const nextOk = !nextCard?.time || year <= Number(nextCard.time.year);

  return previousOk && nextOk;
};

function GameSection({ gameover, setGameover }) {
  const [showHelp, setShowHelp] = useState(
    () => typeof window === "undefined" || window.innerWidth > 640,
  );
  const [isTimedMode, setIsTimedMode] = useState(true);
  const [highScore, setHighScore] = useState(() => getHighScore());
  const [awaitingDecision, setAwaitingDecision] = useState(false);
  const [misplacedIndex, setMisplacedIndex] = useState(null);
  const effectPlayer = useRef(null);

  function playEffect(name) {
    const audio = effectPlayer.current;
    if (!audio) return;
    audio.src = `${import.meta.env.BASE_URL}effects/${name}.mp3`;
    audio.volume = 0.55;
    audio.play()?.catch(() => {
      // Gameplay can continue when the browser blocks audio.
    });
  }

  const playableCards = useMemo(() => validateAndNormalizeCards(cards), []);
  const {
    score,
    pot,
    correctCount,
    currscore,
    lostPot,
    roundOutcome,
    registerCorrectPlacement,
    bankPot,
    bustRound,
    beginRound,
    resetForRetry,
  } = useRoundScoring(setGameover);

  const {
    count,
    tArr,
    displayCard,
    startRound,
    insertCurrentCard,
    drawNextCard,
    resetTimeline,
  } = useTimelineState(playableCards);

  const { timeLeft, startTimer, stopTimer } = useGameTimer(() => {
    playEffect("Time expired");
    setAwaitingDecision(false);
    bustRound(stopTimer);
  });

  const isGameActive = count > 0 && !gameover;
  const nextGain = POINTS_PER_STEP * (correctCount + 1);

  useEffect(() => {
    if (gameover && score > highScore) {
      setHighScore(score);
      saveHighScore(score);
    }
  }, [gameover, score, highScore]);

  const startGame = () => {
    setMisplacedIndex(null);
    setAwaitingDecision(false);
    beginRound();
    startRound();
    playEffect("Draw an event");
    if (isTimedMode) {
      startTimer(90);
    }
  };

  const onInsert = (gapIndex) => {
    if (!displayCard?.title || gameover || awaitingDecision) {
      return;
    }

    const insertion = insertCurrentCard(gapIndex);
    if (!insertion) {
      return;
    }

    const { nextTimeline, placedAt } = insertion;

    if (!isPlacementCorrect(nextTimeline, placedAt)) {
      playEffect("Wrong placement");
      setMisplacedIndex(placedAt);
      setAwaitingDecision(false);
      bustRound(stopTimer);
      return;
    }

    registerCorrectPlacement();

    if (nextTimeline.length >= TIMELINE_SLOTS) {
      playEffect("Bank the pot");
      setAwaitingDecision(false);
      bankPot(stopTimer, "perfect");
      return;
    }

    playEffect("Correct placement");
    setAwaitingDecision(true);
  };

  const onBank = () => {
    if (!awaitingDecision) {
      return;
    }

    setAwaitingDecision(false);
    playEffect("Bank the pot");
    bankPot(stopTimer, "banked");
  };

  const onRisk = () => {
    if (!awaitingDecision) {
      return;
    }

    const { hasNext } = drawNextCard();
    setAwaitingDecision(false);

    if (!hasNext) {
      playEffect("Bank the pot");
      bankPot(stopTimer, "banked");
    } else {
      playEffect("Risk it");
    }
  };

  const hideHelp = () => {
    setShowHelp((visible) => !visible);
  };

  return (
    <div id="gamesection" className="flex w_100">
      <audio ref={effectPlayer} preload="none" />
      <TopSection
        score={score}
        pot={pot}
        highScore={highScore}
        time={timeLeft}
        isTimedMode={isTimedMode}
        onModeToggle={() => setIsTimedMode((mode) => !mode)}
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
              <li>Choose a gap to insert the current event in date order.</li>
              <li>Correct cards add 20, 40, 60, then 80 points to your pot.</li>
              <li>After each correct card, bank the pot or risk it for the next card.</li>
              <li>A wrong insertion or timeout loses the unbanked pot. Banked score stays safe.</li>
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
                {awaitingDecision ? (
                  <div
                    className="decisionPanel"
                    role="group"
                    aria-labelledby="decisionTitle"
                  >
                    <div className="decisionEyebrow">Correct placement</div>
                    <div id="decisionTitle" className="decisionTitle">
                      Bank {pot} or risk it?
                    </div>
                    <p className="decisionText">
                      Banking secures {pot} points and ends this round. Risking
                      draws another event: a correct call adds {nextGain} more,
                      while a mistake or timeout loses the {pot} in your pot.
                    </p>
                    <div className="decisionActions">
                      <button
                        type="button"
                        className="bankBtn"
                        onClick={onBank}
                      >
                        Bank {pot}
                      </button>
                      <button
                        type="button"
                        className="riskBtn"
                        onClick={onRisk}
                      >
                        Risk It · +{nextGain}
                      </button>
                    </div>
                  </div>
                ) : (
                  displayCard?.title && (
                    <div className="cardoutline">
                      <CentralCard data={displayCard} />
                    </div>
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <Timeline
        tArr={tArr}
        onInsert={onInsert}
        activeCard={displayCard}
        canInsert={
          isGameActive && !awaitingDecision && Boolean(displayCard?.title)
        }
        isStatic={false}
      />

      {gameover && roundOutcome && (
        <div
          className="gameoverModalCover"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modalTitle"
        >
          {roundOutcome === "busted" ? (
            <div className="gameoverModal">
              <div id="modalTitle" className="modalHeading">
                Game Over!
              </div>
              <div className="gameoverModalScore">
                Final Score: {score}
                <div className="bustMessage">
                  {lostPot > 0
                    ? `Unbanked pot lost: ${lostPot}`
                    : "No points were banked this round."}
                </div>
              </div>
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
              <RoundReview timeline={tArr} outcome={roundOutcome} misplacedIndex={misplacedIndex} />
              <Timeline tArr={tArr} isStatic={true} />
            </div>
          ) : (
            <div className="gameoverModal">
              <div id="modalTitle" className="modalHeading">
                {roundOutcome === "perfect"
                  ? "Perfect Timeline!"
                  : "Round Banked!"}
              </div>
              <div className="gameoverModalScore">
                Score {score}
                <div className="gameoverModalScoreHelp">
                  +{currscore} banked this round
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
              <RoundReview timeline={tArr} outcome={roundOutcome} misplacedIndex={misplacedIndex} />
              <Timeline tArr={tArr} isStatic={true} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default GameSection;
