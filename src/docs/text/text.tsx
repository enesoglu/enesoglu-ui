import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { Prose, Text } from "../../ui/text";

function Sizes() {
  return (
    <div className="grid gap-4">
      <Text size="large">Every receipt in one place, with its items and its total.</Text>
      <Text>Take a photo and the store, the date and the prices are read from it. Check them before you save.</Text>
      <Text size="small">Photos stay on your device until you save.</Text>
    </div>
  );
}

/** Quiet for what is secondary. Error only for errors, and the words say what is wrong. */
function Tones() {
  return (
    <div className="grid gap-2">
      <Text weight="bold">Greengrocer</Text>
      <Text tone="quiet">3 December, 14 items</Text>
      <Text tone="error">The total does not match the items.</Text>
    </div>
  );
}

/** Figures of one width stand under each other. */
function Numeric() {
  return (
    <div className="grid w-40 gap-1 text-end">
      {["1.111,10 TL", "984,75 TL", "27,00 TL"].map((amount) => (
        <Text key={amount} numeric>
          {amount}
        </Text>
      ))}
    </div>
  );
}

/** Plain HTML, as it comes from Markdown. Nothing in it has a class. */
function Article() {
  return (
    <Prose>
      <h2>How prices are compared</h2>
      <p>
        A price means little without its amount, so <strong>every item is compared by weight or by piece</strong>. You
        can read <a href="#/text/text">how amounts are read</a> from a receipt, or change them by hand.
      </p>
      <ul>
        <li>Items with the same name and unit are one product.</li>
        <li>
          A product can have other names:
          <ul>
            <li>the short one the store prints</li>
            <li>the one you give it</li>
          </ul>
        </li>
      </ul>
      <h3>When a price looks wrong</h3>
      <ol>
        <li>Open the receipt and press the price.</li>
        <li>
          Type the right one, such as <code>42,50</code>, and press <kbd>Enter</kbd>.
        </li>
      </ol>
      <blockquote>A cheap kilo in a large bag is still a cheap kilo.</blockquote>
      <table>
        <thead>
          <tr>
            <th scope="col">Store</th>
            <th scope="col">Tomatoes, 1 kg</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Greengrocer</td>
            <td>48,00 TL</td>
          </tr>
          <tr>
            <td>Supermarket</td>
            <td>61,90 TL</td>
          </tr>
        </tbody>
      </table>
      <pre>
        <code>{"store,item,price\nGreengrocer,Tomatoes,48.00"}</code>
      </pre>
    </Prose>
  );
}

/** A component between the paragraphs keeps its own look. */
function WithComponent() {
  return (
    <Prose>
      <p>Your receipts are yours. You can take them with you at any time, as a table that every program opens.</p>
      <Button kind="secondary">Download as CSV</Button>
      <p>The file holds one row for every item.</p>
    </Prose>
  );
}

export default {
  use: "Text for words set by hand; Prose for an article, help page or anything that arrives as HTML.",
  examples: { Sizes, Tones, Numeric, Article, WithComponent },
  keys: [["Tab", "Goes to the next link in the text"]],
} satisfies Doc;
