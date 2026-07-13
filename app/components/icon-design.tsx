import React from 'react';

export function IconDesign() {
  return (
    <div
      style={{
        background: '#09090b', // zinc-950
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '120px',
        border: '4px solid rgba(255, 255, 255, 0.08)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Glow backdrop */}
      <div
        style={{
          position: 'absolute',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, rgba(139, 92, 246, 0.05) 50%, transparent 100%)',
          filter: 'blur(20px)',
        }}
      />

      {/* Concentric dotted ring */}
      <div
        style={{
          position: 'absolute',
          width: '320px',
          height: '320px',
          borderRadius: '50%',
          border: '4px dashed rgba(16, 185, 129, 0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      />

      {/* Inner glow base */}
      <div
        style={{
          position: 'absolute',
          width: '128px',
          height: '128px',
          borderRadius: '50%',
          background: '#09090b',
          border: '4px solid #10b981',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 30px rgba(16, 185, 129, 0.4)',
        }}
      >
        {/* Play triangle */}
        <div
          style={{
            width: 0,
            height: 0,
            borderTop: '20px solid transparent',
            borderBottom: '20px solid transparent',
            borderLeft: '32px solid #10b981',
            marginLeft: '8px',
          }}
        />
      </div>

      {/* Circular translation arrow styling (as visual SVG embedded in JSX) */}
      <div
        style={{
          position: 'absolute',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#10b981',
          width: '260px',
          height: '260px',
        }}
      >
        <svg
          width="260"
          height="260"
          viewBox="0 0 260 260"
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
        >
          {/* Emerald Arrow segment */}
          <path
            d="M 220 130 A 90 90 0 0 0 60 80"
            stroke="#10b981"
          />
          <path
            d="M 60 40 L 60 80 L 100 80"
            stroke="#10b981"
            strokeLinejoin="round"
          />
          {/* Violet Arrow segment */}
          <path
            d="M 40 130 A 90 90 0 0 0 200 180"
            stroke="#8b5cf6"
          />
          <path
            d="M 200 220 L 200 180 L 160 180"
            stroke="#8b5cf6"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
