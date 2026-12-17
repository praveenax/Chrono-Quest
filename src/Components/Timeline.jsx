import { Fragment } from "react";
import TimelineCard from "./TimelineCard";

const ROMAN_NUMERALS = ["I", "II", "III", "IV", "V"];

const getGapDescription = (timeline, gapIndex, activeTitle) => {
  if (timeline.length === 0) {
    return `Insert "${activeTitle}" onto the timeline`;
  }

  if (gapIndex === 0) {
    return `Insert "${activeTitle}" before "${timeline[0].title}"`;
  }

  if (gapIndex === timeline.length) {
    return `Insert "${activeTitle}" after "${timeline[timeline.length - 1].title}"`;
  }

  return `Insert "${activeTitle}" between "${timeline[gapIndex - 1].title}" and "${timeline[gapIndex].title}"`;
};

function Timeline({
  tArr,
  onInsert,
  activeCard,
  canInsert = false,
  isStatic = false,
}) {
  const activeTitle = activeCard?.title || "";

  const renderGap = (gapIndex) => {
    if (isStatic || !canInsert || !activeTitle) {
      return null;
    }

    const label =
      gapIndex === 0
        ? "Before"
        : gapIndex === tArr.length
          ? "After"
          : "Between";

    return (
      <button
        type="button"
        className="gapButton"
        onClick={() => onInsert(gapIndex)}
        aria-label={getGapDescription(tArr, gapIndex, activeTitle)}
      >
        <span className="gapPlus" aria-hidden="true">
          +
        </span>
        <span className="gapLabel" aria-hidden="true">
          {label}
        </span>
      </button>
    );
  };

  return (
    <section
      id="timeline"
      className={isStatic ? "timelineStatic" : ""}
      aria-label="Chronology timeline"
    >
      <div className="timelineHeader">
        <div className="subtitle">Timeline</div>
        {!isStatic && (
          <div className="timelineGuide" aria-hidden="true">
            {canInsert ? (
              <>
                <span>Choose a glowing gap</span>
                <span className="guideDivider">→</span>
                <span>Oldest left, newest right</span>
              </>
            ) : (
              <span>Place events from oldest to newest</span>
            )}
          </div>
        )}
      </div>
      <div id="timeline-wrap">
        {!isStatic && renderGap(0)}

        {tArr.map((card, index) => (
          <Fragment key={`${card.title}-${index}`}>
            <div className="timelineItem">
              <div className="cardHolder sm_card">
                <span className="slotNumber" aria-hidden="true">
                  {ROMAN_NUMERALS[index] || index + 1}
                </span>
                <TimelineCard data={card} isStatic={isStatic} />
              </div>
            </div>
            {!isStatic && renderGap(index + 1)}
          </Fragment>
        ))}

        {!isStatic &&
          tArr.length === 0 &&
          ROMAN_NUMERALS.map((numeral) => (
            <div className="cardHolder empty-slot" key={numeral}>
              <div className="ghostnum" aria-hidden="true">
                {numeral}
              </div>
            </div>
          ))}
      </div>
    </section>
  );
}

export default Timeline;
