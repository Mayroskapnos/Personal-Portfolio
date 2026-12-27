import { Component, lazy, memo, Suspense, useLayoutEffect, useRef, useState } from "react";
import { Monitor, Details } from "./Monitor";
import { useDeskNavigation } from "./useDeskNavigation";
import "./preview.css";

const DeskScene = lazy(() => import("./scene/DeskScene").then(({ DeskScene }) => ({ default: DeskScene })));

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function SectionNav({ section, open }) {
  // The focused and WebGL-free monitors already contain the main navigation.
  const items =
    section === "Home" ? ["Skills", "CV"] : ["Projects", "Experience", "About", "Skills", "Contact", "CV"];
  return (
    <nav className="desk-sections" aria-label="Portfolio sections">
      {items.map((name) => (
        <button key={name} onClick={() => open(name)} aria-current={section === name ? "page" : undefined}>
          {name}
        </button>
      ))}
    </nav>
  );
}

function ReadingView({ section, open, close }) {
  const dialog = useRef(null);
  const back = useRef(null);
  const focusedHome = section === "Home";
  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    // Closing before unmount lets the browser restore the original trigger.
    return () => element.close();
  }, []);
  useLayoutEffect(() => {
    dialog.current.scrollTop = 0;
    back.current.focus({ preventScroll: true });
  }, [section]);
  return (
    <dialog
      className="desk-reader"
      ref={dialog}
      aria-label={focusedHome ? "Portfolio monitor" : undefined}
      aria-labelledby={focusedHome ? undefined : "desk-section-title"}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === dialog.current) close();
      }}
    >
      <div>
        <div className="reader-bar">
          <button ref={back} onClick={close}>
            ← Back to desk
          </button>
          {!focusedHome && <button onClick={close}>Home</button>}
        </div>
        <SectionNav section={section} open={open} />
        {focusedHome ? (
          <Monitor open={open} reading />
        ) : (
          <Details key={section} section={section} open={open} />
        )}
      </div>
    </dialog>
  );
}

// Opening a reading dialog should not rebuild the static WebGL scene.
const Stage = memo(function Stage({ open, setFailed }) {
  return (
    <div className="desk-stage">
      <DeskScene onFailure={() => setFailed(true)}>
        <Monitor open={open} />
      </DeskScene>
    </div>
  );
});

function FlatMonitor({ open }) {
  return (
    <div className="desk-flat">
      <SectionNav section="Home" open={open} />
      <Monitor open={open} reading />
    </div>
  );
}

export default function DeskPreview() {
  const [failed, setFailed] = useState(false);
  const { section, open, close } = useDeskNavigation();
  const fallback = <FlatMonitor open={open} />;
  return (
    <main className="desk-preview" aria-label="Interactive portfolio desk">
      <SceneBoundary fallback={fallback}>
        {failed ? (
          fallback
        ) : (
          <Suspense fallback={<p role="status">Loading portfolio…</p>}>
            <button className="desk-focus" onClick={() => open("Home")}>
              Focus monitor
            </button>
            <Stage open={open} setFailed={setFailed} />
          </Suspense>
        )}
      </SceneBoundary>
      {section && <ReadingView section={section} open={open} close={close} />}
    </main>
  );
}
