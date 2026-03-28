const EMOJI_OPTIONS = [
  '🦄', '🐸', '🌟', '🦋', '🐱', '🐶', '🐰', '🦊',
  '🐼', '🐨', '🦁', '🐯', '🐮', '🐷', '🐵', '🐔',
  '🦉', '🦩', '🐝', '🐞', '🌈', '⭐', '🌙', '☀️',
  '🌸', '🌺', '🍀', '🍭', '🎀', '💎', '🔮', '🎪',
  '👸', '🧚', '🧜', '🦸', '🎠', '🏰', '🎭', '🎨',
  '❤️', '💜', '💙', '💚', '💛', '🧡', '🩷', '🩵',
];

export default function EmojiPicker({ onSelect, onClose, playerColor }) {
  return (
    <div className="emoji-picker-overlay" onClick={onClose}>
      <div
        className="emoji-picker"
        style={{ '--picker-color': playerColor }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="emoji-picker__title">Scegli un'emoji</div>
        <div className="emoji-picker__grid">
          {EMOJI_OPTIONS.map((emoji) => (
            <button
              key={emoji}
              className="emoji-picker__item"
              onClick={() => onSelect(emoji)}
            >
              {emoji}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
