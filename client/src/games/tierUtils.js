// Maps a question's points value to a difficulty tier shared across stage games.
export function getTier(points) {
  if (points >= 30) return 'hard';
  if (points >= 15) return 'medium';
  return 'easy';
}
