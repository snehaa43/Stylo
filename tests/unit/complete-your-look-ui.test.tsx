// @vitest-environment jsdom
import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CompleteYourLook } from "@/components/stylist/complete-your-look";
import { AMAZON_AFFILIATE_DISCLOSURE } from "@/lib/affiliate/matcher";
import type { MatchedAffiliateProduct } from "@/types/domain";

vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean; unoptimized?: boolean }) => {
    const { fill, unoptimized, ...imgProps } = props;
    void fill;
    void unoptimized;
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...imgProps} alt={props.alt ?? ""} />;
  },
}));

const SAMPLE_PRODUCTS: MatchedAffiliateProduct[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Minimal Black Block Heels",
    category: "footwear",
    color: "black",
    style: "minimal",
    imageUrl: "https://m.media-amazon.com/images/I/heels.jpg",
    affiliateUrl: "https://www.amazon.in/dp/B000000001?tag=stylo-21",
    matchedCategory: "footwear",
    matchedProductName: "Black block heels",
    reason: "Elevates wide-leg trousers cleanly.",
    score: 92,
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    name: "Minimal Silver Hoop Earrings",
    category: "jewelry",
    color: "silver",
    style: "minimal",
    imageUrl: null,
    affiliateUrl: "https://www.amazon.in/dp/B000000002?tag=stylo-21",
    matchedCategory: "jewelry",
    matchedProductName: "Minimal silver earrings",
    reason: "Adds understated light near the neckline.",
    score: 86,
  },
];

describe("CompleteYourLook UI component", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders title, subtitle, responsive product grid, sponsored Amazon links, missing-image fallback, and disclosure", () => {
    const onProductClick = vi.fn();

    const { container } = render(
      <CompleteYourLook
        products={SAMPLE_PRODUCTS}
        loading={false}
        occasion="party"
        onProductClick={onProductClick}
      />
    );

    expect(
      screen.getByRole("heading", { name: "Complete Your Look" })
    ).toBeTruthy();
    expect(
      screen.getByText("Pieces we picked to complement your outfit.")
    ).toBeTruthy();

    // Responsive grid: 2 cols mobile, 3 md, 4 lg
    const grid = container.querySelector(".grid-cols-2");
    expect(grid?.className).toContain("md:grid-cols-3");
    expect(grid?.className).toContain("lg:grid-cols-4");

    // Product names and Shop on Amazon links with sponsored/nofollow
    const links = screen.getAllByRole("link", { name: /Shop on Amazon/i });
    expect(links).toHaveLength(2);
    expect(links[0]!.getAttribute("href")).toBe(SAMPLE_PRODUCTS[0]!.affiliateUrl);
    expect(links[0]!.getAttribute("target")).toBe("_blank");
    expect(links[0]!.getAttribute("rel")).toContain("sponsored");
    expect(links[0]!.getAttribute("rel")).toContain("nofollow");
    expect(links[0]!.getAttribute("rel")).toContain("noopener");

    // Click tracking callback fires
    fireEvent.click(links[0]!);
    expect(onProductClick).toHaveBeenCalledTimes(1);
    expect(onProductClick).toHaveBeenCalledWith(SAMPLE_PRODUCTS[0]);

    // Missing product image renders clean fallback label without broken img
    expect(
      screen.getByLabelText("Minimal Silver Hoop Earrings preview unavailable")
    ).toBeTruthy();

    // Concise Amazon Associates disclosure is shown
    expect(screen.getByText(AMAZON_AFFILIATE_DISCLOSURE)).toBeTruthy();
  });

  it("renders a subtle loading state while affiliate products are fetched asynchronously", () => {
    render(<CompleteYourLook products={[]} loading={true} />);
    expect(
      screen.getByRole("heading", { name: "Complete Your Look" })
    ).toBeTruthy();
    expect(screen.getByLabelText("Finding complementary pieces")).toBeTruthy();
  });

  it("renders nothing when not loading and no matching products exist", () => {
    const { container } = render(
      <CompleteYourLook products={[]} loading={false} />
    );
    expect(container.firstChild).toBeNull();
  });
});
