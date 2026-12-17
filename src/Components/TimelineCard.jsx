import { motion } from "framer-motion";

function TimelineCard({ position, data, moveTo, emptyTL, count, isStatic }) {
  const onImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = "./card-placeholder.svg";
  };

  if (data && data.title !== "") {
    return (
      <>
        <motion.div
          className={
            isStatic ? "centralCard timelineCardExit" : "centralCard tl"
          }
          role={isStatic ? undefined : "button"}
          tabIndex={isStatic ? undefined : 0}
          aria-label={
            isStatic ? undefined : `Swap "${data.title}" with the empty slot`
          }
          onClick={() => {
            if (!isStatic) {
              moveTo(position, data);
            }
          }}
          onKeyDown={(e) => {
            if (!isStatic && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              moveTo(position, data);
            }
          }}
          whileHover={
            isStatic
              ? undefined
              : { y: -4, transition: { duration: 0.18 } }
          }
        >
          <img
            className="centralCardImage tlImage"
            src={data["image"]}
            alt={data["title"] || "Timeline event card"}
            onError={onImageError}
          />
          <div className="centralCardText tlText">{data["title"]}</div>

          {isStatic && data && data?.time && data?.time?.display && (
            <div className="centralCardText tlText2">
              {data["time"]["display"]}
            </div>
          )}
        </motion.div>
      </>
    );
  } else {
    return (
      <>
        {emptyTL === position && count === 4 && !isStatic && (
          <div className="promptmsg">Last Card! Choose Wisely!</div>
        )}
        {emptyTL === position && count !== 4 && !isStatic && (
          <div className="promptmsg">Next Card here!</div>
        )}
      </>
    );
  }
}

export default TimelineCard;
