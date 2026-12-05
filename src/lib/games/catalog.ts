import type { GameDefinition, GameSlug } from "./types";

/** Single source of truth for every published game and its presentation. */
export const GAMES: GameDefinition[] = [
  {
    slug: "memory-match", title: "Memory Match", category: "Puzzle",
    blurb: "Flip cards and pair them up. Fewer moves and less time score higher.",
    artwork: "/games/memory-match.svg", artworkAlt: "Illustrated grid of memory cards with matching star symbols.",
    features: ["3 difficulty levels", "Move counter", "Live score and timer", "Personal replay"],
    howToPlay: ["Choose a difficulty to set the number of pairs.", "Turn over two cards at a time to find a matching pair.", "Matched pairs stay face up; a wrong pair turns back.", "Clear the board to finish. Moves and time are recorded."],
    controls: "Click, tap, or focus a card and press Enter or Space.",
    scoreRule: { min: 0, max: 800, unit: "points", direction: "higher", how: "100 points per matched pair, less 4 per wasted move and 2 per second elapsed, never below zero." },
  },
  {
    slug: "brain-battle", title: "Brain Battle", category: "Brain",
    blurb: "A short quiz on the Foundation's work and general knowledge.",
    artwork: "/games/brain-battle.svg", artworkAlt: "Bright brain-shaped quiz illustration with a question and answer motif.",
    features: ["Timed questions", "Instant answer feedback", "Score summary", "Replay the quiz"],
    howToPlay: ["Answer each multiple-choice question before the timer runs out.", "A correct answer scores a point; a wrong answer scores nothing.", "The quiz ends after the final question or when time expires.", "Your result shows correct answers and completion time."],
    controls: "Click, tap, or use the arrow keys and Enter.",
    scoreRule: { min: 0, max: 8, unit: "correct", direction: "higher", how: "One point per correctly answered question." },
  },
  {
    slug: "stack-it", title: "Stack It", category: "Arcade",
    blurb: "Drop each block on the one below. Miss the overlap and the run ends.",
    artwork: "/games/stack-it.svg", artworkAlt: "Tower of coloured blocks stacked with precision.",
    features: ["Precision controls", "Live block count", "Progressive challenge", "Instant replay"],
    howToPlay: ["A block slides across the top of the tower.", "Drop it so it lands on the block below.", "The overhang is trimmed away, so each block gets narrower.", "Miss the tower completely and the run ends."],
    controls: "Press Space, Enter, or click to drop.",
    scoreRule: { min: 0, max: 200, unit: "blocks", direction: "higher", how: "One point per successfully stacked block." },
  },
  {
    slug: "charity-penalty", title: "Charity Penalty Challenge", category: "Sports",
    blurb: "Five penalties. Pick your corner and beat the keeper.",
    artwork: "/games/charity-penalty.svg", artworkAlt: "Football penalty scene showing a ball aimed toward a goal.",
    features: ["Five penalty kicks", "Three shot directions", "Keeper reactions", "Goal tally and replay"],
    howToPlay: ["You take five penalties against the keeper.", "Choose left, centre, or right before each kick.", "The keeper dives one way. If you pick differently, you score.", "Your final score is the number of goals from five."],
    controls: "Click or tap a direction, or press the left, down, and right arrow keys.",
    scoreRule: { min: 0, max: 5, unit: "goals", direction: "higher", how: "One point per goal scored out of five penalties." },
  },
  {
    slug: "reflex-rush", title: "Reflex Rush", category: "Arcade",
    blurb: "The original REFI 30-second challenge. Tap the target as often as you can.",
    artwork: "/games/reflex-rush.svg", artworkAlt: "Target graphic for a fast-paced thirty-second reflex challenge.",
    features: ["30-second round", "Moving target", "Live hit counter", "Share your result"],
    howToPlay: ["Start the round and tap the moving target.", "The target moves after every hit, so accuracy matters more than speed.", "The round lasts 30 seconds.", "Your score is the number of hits."],
    controls: "Click, tap, or press Enter or Space while the target has focus.",
    scoreRule: { min: 0, max: 300, unit: "hits", direction: "higher", how: "One point per successful hit within the 30-second round." },
  },
];

export const GAME_SLUGS: GameSlug[] = GAMES.map((game) => game.slug);
export const GAME_CATEGORIES: GameDefinition["category"][] = ["Brain", "Puzzle", "Arcade", "Sports"];
export function getGame(slug: string): GameDefinition | undefined { return GAMES.find((game) => game.slug === slug); }
export function gamesInCategory(category: GameDefinition["category"]): GameDefinition[] { return GAMES.filter((game) => game.category === category); }
