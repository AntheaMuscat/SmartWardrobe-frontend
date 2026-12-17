import { render, screen } from "@testing-library/react";
import App from "./App";

beforeEach(() => {
   global.fetch = jest.fn(() => new Promise(() => {}));
});

test("renders the navigation", () => {
   render(<App />);
   expect(screen.getByText("Smart Wardrobe")).toBeInTheDocument();
});
