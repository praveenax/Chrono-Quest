import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import App from "./App";

vi.mock("./cards.json", () => ({
  default: [
    {
      title: "Event A",
      image: "https://example.com/a.jpg",
      time: { year: 1000, ad: true, month: 1, day: 1, display: "1000" },
    },
    {
      title: "Event B",
      image: "https://example.com/b.jpg",
      time: { year: 1200, ad: true, month: 1, day: 1, display: "1200" },
    },
    {
      title: "Event C",
      image: "https://example.com/c.jpg",
      time: { year: 1400, ad: true, month: 1, day: 1, display: "1400" },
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

test("renders game title and start button", () => {
  render(<App />);
  openGame();
  expect(screen.getByText("Chrono Quest!")).toBeInTheDocument();
  expect(screen.getByText("Start Game!")).toBeInTheDocument();
});

test("completes one round and shows score", async () => {
  render(<App />);
  openGame();

  fireEvent.click(screen.getByText("Start Game!"));

  insertAfter("Event B", "Event A");
  insertAfter("Event C", "Event B");
  insertAfter("Event D", "Event C");
  insertAfter("Event E", "Event D");

  expect(await screen.findByText("End of Round!")).toBeInTheDocument();
  expect(screen.getByText(/Score 80/)).toBeInTheDocument();
});

test("inserts the active event into a chosen gap between timeline cards", () => {
  render(<App />);
  openGame();
  fireEvent.click(screen.getByText("Start Game!"));

  insertAfter("Event B", "Event A");
  fireEvent.click(
    screen.getByRole("button", {
      name: 'Insert "Event C" between "Event A" and "Event B"',
    }),
  );

  const timelineTitles = Array.from(
    document.querySelectorAll("#timeline .timelineItem .tlText"),
  ).map((element) => element.textContent);

  expect(timelineTitles).toEqual(["Event A", "Event C", "Event B"]);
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
