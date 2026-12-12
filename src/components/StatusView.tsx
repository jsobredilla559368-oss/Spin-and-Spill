interface StatusViewProps {
  mode: "loading" | "error";
  errorMessage?: string;
  onRetry?: () => void;
}

export function StatusView({ mode, errorMessage, onRetry }: StatusViewProps) {
  if (mode === "loading") {
    return (
      <section aria-labelledby="loading-heading">
        <h1 id="loading-heading" className="editorial-heading">
          Spin &amp; Know
        </h1>
        <div id="state-loading" className="status-panel" aria-live="polite">
          <h2 className="status-title">Loading question deck…</h2>
          <p className="status-copy">
            Preparing 1,500 clean questions, 64 casino cards, and 188 harmless forfeits.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="error-heading">
      <h1 id="error-heading" className="editorial-heading">
        Spin &amp; Know
      </h1>
      <div id="state-error" className="status-panel status-panel-error" role="alert">
        <h2 className="status-title">Could not load the question deck</h2>
        <p id="error-detail" className="status-copy">
          {errorMessage ||
            "Serve this app over HTTP (for example, npm run dev, npm run preview, or python -m http.server) so fetch() can read questions.json and penalties.json."}
        </p>
        <div className="status-actions">
          <button
            type="button"
            id="btn-retry-load"
            className="btn btn-primary"
            onClick={onRetry}
          >
            <span className="btn-label">Retry loading deck</span>
          </button>
        </div>
      </div>
    </section>
  );
}
