'use client';

export function BeamLogoLoader({ label = 'Loading Beam…', size = 48, inline = false }) {
  if (inline) {
    return (
      <span className="beam-loader-inline" aria-label={label}>
        <span className="beam-loader-ring sm">
          <img src="/beam-logo.webp" alt="Beam" width={18} height={14} />
        </span>
        {label && <span>{label}</span>}
      </span>
    );
  }

  return (
    <div className="beam-loader-overlay" role="status" aria-live="polite">
      <div className="beam-loader-card glass">
        <div className="beam-loader-ring" style={{ width: size + 24, height: size + 24 }}>
          <img
            src="/beam-logo.webp"
            alt="Beam"
            width={size}
            height={Math.round(size * 0.8)}
          />
        </div>
        <div className="beam-loader-text">{label}</div>
      </div>
    </div>
  );
}
