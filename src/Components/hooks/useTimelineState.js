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
        return { nextTimeline: tArr, complete: false, placedAt: -1 };
      }

      const safeGap = Math.max(0, Math.min(gapIndex, tArr.length));
      const nextTimeline = [...tArr];
      nextTimeline.splice(safeGap, 0, displayCard);
      setTArr(nextTimeline);

      const nextCard = shuffledCards[count];
      const complete = nextTimeline.length >= TIMELINE_SLOTS || !nextCard;
      setDisplayCard(complete ? makeEmptyCard() : nextCard);
      setCount((previous) => previous + 1);

      return { nextTimeline, complete, placedAt: safeGap };
    },
    [count, displayCard, shuffledCards, tArr],
  );

  return {
    count,
    tArr,
    displayCard,
    startRound,
    insertCurrentCard,
    resetTimeline,
  };
}

export { makeEmptyCard };
export default useTimelineState;
