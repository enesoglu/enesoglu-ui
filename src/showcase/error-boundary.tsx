import { Component, type ReactNode } from "react";
import { Status } from "../ui/status";

/** Keeps one broken example from taking the whole showcase down. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { message?: string }> {
  state: { message?: string } = {};

  static getDerivedStateFromError(error: unknown) {
    return { message: String(error) };
  }

  render() {
    if (this.state.message === undefined) return this.props.children;
    return <Status kind="error">This example failed: {this.state.message}</Status>;
  }
}
