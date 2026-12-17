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

  for (let i = 0; i < 5; i += 1) {
    const activeCard = document.querySelector("#displayCard .centralCard");
    fireEvent.click(activeCard);
  }

  expect(await screen.findByText("End of Round!")).toBeInTheDocument();
  expect(screen.getByText(/Score 80/)).toBeInTheDocument();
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
