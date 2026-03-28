import { useState, useRef, useCallback } from 'react';

const STATES = {
  EMPTY: 'empty',
  HOLDING: 'holding',
  VOTED: 'voted',
  REPOSITION: 'reposition',
};

export default function PlayerButton({ player, gameActive, onHold, onRelease, rotated, state: externalState }) {
  const pointerIdRef = useRef(null);
  const state = externalState || STATES.EMPTY;

  const handlePointerDown = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (pointerIdRef.current !== null) return;
    pointerIdRef.current = e.pointerId;
    e.target.setPointerCapture(e.pointerId);
    onHold?.(player.id, e.pointerId);
  }, [player.id, onHold]);

  const handlePointerUp = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.pointerId !== pointerIdRef.current) return;
    pointerIdRef.current = null;
    onRelease?.(player.id);
  }, [player.id, onRelease]);

  const handlePointerLeave = useCallback((e) => {
    if (e.pointerId !== pointerIdRef.current) return;
    pointerIdRef.current = null;
    onRelease?.(player.id);
  }, [player.id, onRelease]);

  const stateContent = {
    [STATES.EMPTY]: { icon: player.emoji, text: 'Metti il dito!' },
    [STATES.HOLDING]: { icon: player.emoji, text: player.name },
    [STATES.VOTED]: { icon: '✓', text: 'SÌ!' },
    [STATES.REPOSITION]: { icon: '👆', text: 'Rimetti il dito!' },
  };

  const { icon, text } = stateContent[state] || stateContent[STATES.EMPTY];

  return (
    <div
      className={`player-button player-button--${state}`}
      style={{
        '--player-color': player.color,
        transform: rotated ? 'rotate(180deg)' : 'none',
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="player-button__icon">{icon}</span>
      <span className="player-button__text">{text}</span>
    </div>
  );
}

export { STATES };
