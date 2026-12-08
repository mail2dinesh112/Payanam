import AirplaneIcon from "./AirplaneIcon";
import "./FloatingLoader.css";

/**
 * PAYANAM — Floating flight loader
 *  - message    : text under the plane ("…" at the end is animated)
 *  - fullScreen : fixed overlay covering the app
 *  - height     : minimum height in px when inline (default 180)
 *  - show       : render only when true, e.g. show={isLoading}
 */
export default function FloatingLoader({
  message = "Loading your journey…",
  fullScreen = false,
  height = 180,
  show = true,
}) {
  if (!show) return null;

  const scene = (
    <div
      className="pyl-float"
      style={fullScreen ? undefined : { minHeight: height }}
      role="status"
      aria-live="polite"
    >
      <div className="pyl-float-flight">
        <AirplaneIcon className="pyl-float-plane" />
        <span className="pyl-float-shadow" aria-hidden="true" />
      </div>
      {message && (
        <p className="pyl-float-message">
          {message.replace(/(…|\.{3})$/, "")}
          <span className="pyl-dots" aria-hidden="true" />
        </p>
      )}
      <span className="pyl-sr">{message || "Loading"}</span>
    </div>
  );

  return fullScreen ? <div className="pyl-overlay">{scene}</div> : scene;
}
