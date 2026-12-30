// @vitest-environment jsdom
import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AMAZON_SHOPPING_URL,
  CompleteYourLook,
} from "@/components/stylist/complete-your-look";

vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} alt={props.alt ?? ""} />
  ),
}));

describe("CompleteYourLook Amazon Shopping section", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the Amazon shopping page link with sponsored/nofollow attributes and disclosure, without individual product cards", () => {
    render(<CompleteYourLook occasion="party" />);

    expect(
      screen.getByRole("heading", { name: "Complete Your Look" })
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Finish your party outfit" })
    ).toBeTruthy();

    const links = screen.getAllByRole("link", { name: /Shop on Amazon/i });
    expect(links).toHaveLength(1);
    expect(links[0]!.getAttribute("href")).toBe(AMAZON_SHOPPING_URL);
    expect(links[0]!.getAttribute("href")).toBe(
      "https://link.amazon/B0fhkzHTA"
    );
    expect(links[0]!.getAttribute("target")).toBe("_blank");
    expect(links[0]!.getAttribute("rel")).toContain("sponsored");
    expect(links[0]!.getAttribute("rel")).toContain("nofollow");
    expect(links[0]!.getAttribute("rel")).toContain("noopener");

    expect(screen.getByAltText("Amazon").getAttribute("src")).toBe(
      "/images/affiliate/amazon-logo.svg"
    );
    expect(screen.queryByText(/Amazon Associate/i)).toBeNull();
    // Ensure no individual product articles are rendered
    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });

  it("uses clean fallback copy when no occasion is provided", () => {
    render(<CompleteYourLook />);
    expect(
      screen.getByRole("heading", {
        name: "Finish your outfit with complementary pieces",
      })
    ).toBeTruthy();
  });
});
