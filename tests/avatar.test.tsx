import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar, AvatarGroup } from "../src/ui/avatar";

describe("Avatar", () => {
  it("is an image named after the person, with initials from the first and last word", () => {
    render(<Avatar name="ışık can ince" locale="tr" src="/not-loaded.png" />);
    expect(screen.getByRole("img", { name: "ışık can ince" })).toHaveTextContent(/^Iİ$/);
  });

  it("says nothing beside a written name", () => {
    render(<Avatar name="Ada" decorative />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("A").closest('[aria-hidden="true"]')).not.toBeNull();
  });
});

describe("AvatarGroup", () => {
  const people = (count: number) => Array.from({ length: count }, (_, index) => <Avatar key={index} name={`P${index}`} />);

  it("counts the rest, but never hides a single one", () => {
    const { rerender } = render(
      <AvatarGroup aria-label="Players" max={3} moreLabel={(count) => `${count} kişi daha`}>
        {people(6)}
      </AvatarGroup>,
    );
    expect(screen.getAllByRole("img")).toHaveLength(3);
    expect(screen.getByRole("list", { name: "Players" })).toHaveTextContent("+33 kişi daha");
    rerender(<AvatarGroup max={3}>{people(4)}</AvatarGroup>);
    expect(screen.getAllByRole("img")).toHaveLength(4);
  });
});
