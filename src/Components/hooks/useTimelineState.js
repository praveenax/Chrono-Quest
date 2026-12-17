import { useCallback, useState } from "react";
import _ from "lodash";

const TIMELINE_SLOTS = 5;

const makeEmptyCard = () => ({
  title: "",
  image: "",
  timestamp: 0,
});

function useTimelineState(cards) {
  const [count, setCount] = useState(0);
  const [tArr, setTArr] = useState([]);
  const [displayCard, setDisplayCard] = useState(makeEmptyCard());
  const [shuffledCards, setShuffled] = useState([]);

  const resetTimeline = useCallback(() => {
    setCount(0);
    setTArr([]);
    setDisplayCard(makeEmptyCard());
    setShuffled([]);
  }, []);

  const startRound = useCallback(() => {
    if (!cards.length) {
      resetTimeline();
      return;
    }

    const randCards = _.shuffle(cards);
    setShuffled(randCards);
    setTArr([randCards[0]]);
    setDisplayCard(randCards[1] || makeEmptyCard());
    setCount(randCards[1] ? 2 : 1);
  }, [cards, resetTimeline]);

  const insertCurrentCard = useCallback(
    (gapIndex) => {
      if (!displayCard?.title) {
        return null;
      }

      const safeGap = Math.max(0, Math.min(gapIndex, tArr.length));
      const nextTimeline = [...tArr];
      nextTimeline.splice(safeGap, 0, displayCard);
      setTArr(nextTimeline);
      setDisplayCard(makeEmptyCard());

      return { nextTimeline, placedAt: safeGap, insertedCard: displayCard };
    },
    [displayCard, tArr],
  );

  const drawNextCard = useCallback(() => {
    if (tArr.length >= TIMELINE_SLOTS) {
      return { hasNext: false };
    }

    const nextCard = shuffledCards[count];
    if (!nextCard) {
      return { hasNext: false };
    }

    setDisplayCard(nextCard);
    setCount((previous) => previous + 1);
    return { hasNext: true, card: nextCard };
  }, [count, shuffledCards, tArr.length]);

  return {
    count,
    tArr,
    displayCard,
    startRound,
    insertCurrentCard,
    drawNextCard,
    resetTimeline,
  };
}

export { makeEmptyCard, TIMELINE_SLOTS };
export default useTimelineState;
