import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";

const KEY = "grokoholic.strip.dismissed";

export function WelcomeStrip() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === "1") return;
    } catch {
      /* private mode */
    }
    setShow(true);
  }, []);

  if (!show) return null;

  function dismiss() {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* ignore */
    }
    setShow(false);
  }

  return (
    <aside className="welcome-strip" aria-label="Getting started">
      <Link to="/eco" className="welcome-btn is-solid">
        Watch
      </Link>
      <p className="welcome-outcome">
        New here? Watch the film, then get Grokoholic.
      </p>
      <button type="button" className="welcome-gotit" onClick={dismiss}>
        Got it
      </button>
    </aside>
  );
}
