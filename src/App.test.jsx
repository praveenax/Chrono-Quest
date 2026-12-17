import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import App from "./App";

beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
});

test("cycles both music tracks on the same player across view changes", () => {
  const { container } = render(<App />);
  const audio = container.querySelector("audio");
  fireEvent.click(screen.getByRole("button", { name: "Back To Game" }));
  expect(audio.play).toHaveBeenCalled();
  expect(audio.src).toMatch(/bgm1\.mp3$/);
  fireEvent.ended(audio);
  expect(audio.src).toMatch(/bgm2\.mp3$/);
  fireEvent.click(screen.getByRole("button", { name: "Open Preview Section" }));
  expect(container.querySelector("audio")).toBe(audio);
  expect(audio.src).toMatch(/bgm2\.mp3$/);
  fireEvent.ended(audio);
  expect(audio.src).toMatch(/bgm1\.mp3$/);
});

vi.mock("./cards.json", () => ({
  default: [
    {
      title: "Event A",
      image: "https://example.com/a.jpg",
      time: { year: 1000, ad: true, month: 1, day: 1, display: "1000" },
    },
    {
      title: "Event C",
      image: "https://example.com/c.jpg",
      time: { year: 1400, ad: true, month: 1, day: 1, display: "1400" },
    },
    {
      title: "Event B",
      image: "https://example.com/b.jpg",
      time: { year: 1200, ad: true, month: 1, day: 1, display: "1200" },
    },
    {
      title: "Event D",
      image: "https://example.com/d.jpg",
      time: { year: 1600, ad: true, month: 1, day: 1, display: "1600" },
    },
    {
      title: "Event E",
      image: "https://example.com/e.jpg",
      time: { year: 1800, ad: true, month: 1, day: 1, display: "1800" },
    },
  ],
}));

vi.mock("lodash", () => ({
  default: {
    shuffle: (arr) => arr,
  },
}));

const openGame = () => {
  const backButton = screen.queryByRole("button", { name: "Back To Game" });
  if (backButton) {
    fireEvent.click(backButton);
  }
};

const insertAfter = (cardTitle, anchorTitle) => {
  fireEvent.click(
    screen.getByRole("button", {
      name: `Insert "${cardTitle}" after "${anchorTitle}"`,
    }),
  );
};

const insertBetween = (cardTitle, beforeTitle, afterTitle) => {
  fireEvent.click(
    screen.getByRole("button", {
      name: `Insert "${cardTitle}" between "${beforeTitle}" and "${afterTitle}"`,
    }),
  );
};

const riskIt = () => {
  fireEvent.click(screen.getByRole("button", { name: /^Risk It/ }));
};

test("renders game title and start button", () => {
  render(<App />);
  openGame();
  expect(screen.getByText("Chrono Quest!")).toBeInTheDocument();
  expect(screen.getByText("Start Game!")).toBeInTheDocument();
});

test("risks through a perfect round and banks the full pot", async () => {
  render(<App />);
  openGame();

  fireEvent.click(screen.getByText("Start Game!"));

  insertAfter("Event C", "Event A");
  riskIt();
  insertBetween("Event B", "Event A", "Event C");
  riskIt();
  insertAfter("Event D", "Event C");
  riskIt();
  insertAfter("Event E", "Event D");

  expect(await screen.findByText("Perfect Timeline!")).toBeInTheDocument();
  const summary = screen.getByText("Round review");
  const review = summary.closest("details");
  expect(review.open).toBe(false);
  fireEvent.click(summary);
  expect(review.open).toBe(true);
  expect(screen.getAllByText("Correct", { exact: true })).toHaveLength(4);
  fireEvent.click(summary);
  expect(review.open).toBe(false);
  expect(screen.getByText(/Score 200/)).toBeInTheDocument();
  expect(screen.getByText("+200 banked this round")).toBeInTheDocument();
});

test("inserts the active event into a chosen gap between timeline cards", () => {
  render(<App />);
  openGame();
  fireEvent.click(screen.getByText("Start Game!"));

  insertAfter("Event C", "Event A");
  riskIt();
  insertBetween("Event B", "Event A", "Event C");

  const timelineTitles = Array.from(
    document.querySelectorAll("#timeline .timelineItem .tlText"),
  ).map((element) => element.textContent);

  expect(timelineTitles).toEqual(["Event A", "Event B", "Event C"]);
  expect(screen.getByRole("button", { name: "Bank 60" })).toBeInTheDocument();
});

test("banks the pot and keeps banked score after a later bust", () => {
  render(<App />);
  openGame();
  fireEvent.click(screen.getByText("Start Game!"));

  insertAfter("Event C", "Event A");
  fireEvent.click(screen.getByRole("button", { name: "Bank 20" }));

  expect(screen.getByText("Round Banked!")).toBeInTheDocument();
  expect(screen.getByText("You banked your pot after a correct placement.")).toBeInTheDocument();
  expect(screen.getByText(/Score 20/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Next Round!" }));

  insertAfter("Event C", "Event A");
  riskIt();
  insertAfter("Event B", "Event C");

  expect(screen.getByText("Game Over!")).toBeInTheDocument();
  expect(screen.getByText("Reversed")).toBeInTheDocument();
  expect(screen.getByText("Correct", { exact: true })).toBeInTheDocument();
  expect(screen.getByText("Place Event B (1200) between Event A (1000) and Event C (1400) to put the timeline in year order.")).toBeInTheDocument();
  expect(screen.getByText("Final Score: 20")).toBeInTheDocument();
  expect(screen.getByText("Unbanked pot lost: 20")).toBeInTheDocument();
});

test("switches between the game and card preview", () => {
  render(<App />);
  openGame();

  fireEvent.click(screen.getByRole("button", { name: "Open Preview Section" }));
  expect(screen.getByText("Cards Preview / Data Test")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Back To Game" }));
  expect(screen.getByText("Chrono Quest!")).toBeInTheDocument();
  expect(screen.getByText("Start Game!")).toBeInTheDocument();
});
