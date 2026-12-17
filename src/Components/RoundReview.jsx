const eventLabel = (card) => `${card.title} (${card.time.year})`;

function RoundReview({ timeline, outcome, misplacedIndex }) {
  let explanation;
  if (outcome === "perfect") {
    explanation = "You completed the timeline in year order. Your full pot was banked.";
  } else if (outcome === "banked") {
    explanation = "You banked your pot after a correct placement.";
  } else if (misplacedIndex === null) {
    explanation = "Time ran out before you banked the pot or completed the timeline.";
  } else {
    const misplaced = timeline[misplacedIndex];
    const others = timeline.filter((_, index) => index !== misplacedIndex);
    const next = others.findIndex((card) => card.time.year > misplaced.time.year);
    let gap;
    if (next === -1) gap = `after ${eventLabel(others.at(-1))}`;
    else if (next === 0) gap = `before ${eventLabel(others[0])}`;
    else gap = `between ${eventLabel(others[next - 1])} and ${eventLabel(others[next])}`;
    explanation = `Place ${eventLabel(misplaced)} ${gap} to put the timeline in year order.`;
  }

  return (
    <details className="roundReview">
      <summary>Round review</summary>
      <p>{explanation}</p>
      {timeline.length === 1 ? (
        <p>Only the anchor was placed. There are no pairs to compare.</p>
      ) : (
        <ol aria-label="Adjacent pairs in your timeline">
          {timeline.slice(1).map((right, index) => {
            const left = timeline[index];
            const reversed = left.time.year > right.time.year;
            const tied = left.time.year === right.time.year;
            return (
              <li key={right.title}>
                <strong className={reversed ? "pairReversed" : "pairCorrect"}>
                  {reversed ? "Reversed" : tied ? "Same year · either order counts" : "Correct"}
                </strong>
                <span>{eventLabel(left)} → {eventLabel(right)}</span>
              </li>
            );
          })}
        </ol>
      )}
    </details>
  );
}

export default RoundReview;
