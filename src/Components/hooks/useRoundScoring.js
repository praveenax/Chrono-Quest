import { useCallback, useRef, useState } from "react";

const POINTS_PER_STEP = 20;

function useRoundScoring(setGameover) {
  const hasResolvedRound = useRef(false);
  const correctCountRef = useRef(0);
  const potRef = useRef(0);

  const [score, setScore] = useState(0);
  const [pot, setPot] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [currscore, setCurrscore] = useState(0);
  const [lostPot, setLostPot] = useState(0);
  const [roundOutcome, setRoundOutcome] = useState(null);

  const registerCorrectPlacement = useCallback(() => {
    const nextCount = correctCountRef.current + 1;
    const gain = POINTS_PER_STEP * nextCount;
    const nextPot = potRef.current + gain;

    correctCountRef.current = nextCount;
    potRef.current = nextPot;
    setCorrectCount(nextCount);
    setPot(nextPot);

    return { gain, pot: nextPot, correctCount: nextCount };
  }, []);

  const bankPot = useCallback(
    (stopTimer, outcome = "banked") => {
      if (hasResolvedRound.current) {
        return 0;
      }

      hasResolvedRound.current = true;
      const bankedAmount = potRef.current;
      setCurrscore(bankedAmount);
      setLostPot(0);
      setRoundOutcome(outcome);
      setScore((previousScore) => previousScore + bankedAmount);
      setGameover(true);
      stopTimer();
      return bankedAmount;
    },
    [setGameover],
  );

  const bustRound = useCallback(
    (stopTimer) => {
      if (hasResolvedRound.current) {
        return;
      }

      hasResolvedRound.current = true;
      setLostPot(potRef.current);
      setCurrscore(0);
      setPot(0);
      potRef.current = 0;
      setRoundOutcome("busted");
      setGameover(true);
      stopTimer();
    },
    [setGameover],
  );

  const beginRound = useCallback(() => {
    hasResolvedRound.current = false;
    correctCountRef.current = 0;
    potRef.current = 0;
    setCorrectCount(0);
    setPot(0);
    setCurrscore(0);
    setLostPot(0);
    setRoundOutcome(null);
  }, []);

  const resetForRetry = useCallback(() => {
    hasResolvedRound.current = false;
    correctCountRef.current = 0;
    potRef.current = 0;
    setScore(0);
    setPot(0);
    setCorrectCount(0);
    setCurrscore(0);
    setLostPot(0);
    setRoundOutcome(null);
  }, []);

  return {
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
  };
}

export { POINTS_PER_STEP };
export default useRoundScoring;
