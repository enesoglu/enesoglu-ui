import { Icon } from "../brand/icon";
import { IconButton, type IconButtonProps } from "./icon-button";

/**
 * The cross that closes a window, a message or a chip: 44 px, quiet. Inside a
 * Base UI popup, pass it to the closing part: `render={<CloseButton />}`.
 */

export type CloseButtonProps = Omit<IconButtonProps, "children" | "kind" | "size">;

export function CloseButton({ "aria-label": label = "Close", ...rest }: CloseButtonProps) {
  return (
    <IconButton size="small" aria-label={label} {...rest}>
      <Icon name="x" size={20} />
    </IconButton>
  );
}
