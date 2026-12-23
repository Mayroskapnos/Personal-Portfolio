import { Component, memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import { DeskScene } from "./scene/DeskScene";
import { Monitor, Details } from "./Monitor";
import "./preview.css";

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function ReadingView({ section, open, close }) {
  const dialog = useRef(null);
  const back = useRef(null);
  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  useEffect(() => {
    dialog.current.scrollTop = 0;
    back.current.focus({ preventScroll: true });
  }, [section]);
  return (
    <dialog
      className="desk-reader"
      ref={dialog}
      aria-label="Portfolio monitor"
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
          {section !== "Home" && <button onClick={() => open("Home")}>Home</button>}
        </div>
        {section === "Home" ? <Monitor open={open} reading /> : <Details section={section} open={open} />}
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

export default function DeskPreview({ fallback }) {
  const [failed, setFailed] = useState(false);
  const [section, open] = useState(null);
  if (failed) return fallback;
  return (
    <SceneBoundary fallback={fallback}>
      <main className="desk-preview" aria-label="Interactive portfolio desk">
        <button className="desk-focus" onClick={() => open("Home")}>
          Focus monitor
        </button>
        <Stage open={open} setFailed={setFailed} />
        {section && <ReadingView section={section} open={open} close={() => open(null)} />}
      </main>
    </SceneBoundary>
  );
}
