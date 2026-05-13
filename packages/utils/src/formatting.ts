export const titleCase = (value: string): string =>
  value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');

export const formatClueLabel = (word: string, number: number): string =>
  `${titleCase(word)} (${number})`;

export const formatTeamName = (team: 'red' | 'blue'): string =>
  team === 'red' ? 'Red Team' : 'Blue Team';

export const formatGuessSummary = (remainingGuesses: number): string =>
  `${remainingGuesses} guess${remainingGuesses === 1 ? '' : 'es'} remaining`;
