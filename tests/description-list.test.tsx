import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DescriptionList } from "../src/ui/description-list";

describe("DescriptionList", () => {
  it("pairs names with values and writes the missing ones", () => {
    render(
      <DescriptionList
        missing="Yok"
        items={[{ term: "Store", value: "Market" }, { term: "Items", value: 0 }, { term: "Branch" }, { term: "Note", value: "" }]}
      />,
    );
    expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual(["Store", "Items", "Branch", "Note"]);
    // zero is a value
    expect(screen.getAllByRole("definition").map((value) => value.textContent)).toEqual(["Market", "0", "Yok", "Yok"]);
  });
});
