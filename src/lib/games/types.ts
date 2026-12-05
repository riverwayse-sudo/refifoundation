/**
 * Shared types for the Games for Charity hub.
 * Game rules live in this folder as pure functions so they can be unit tested.
 */
export type GameCategory = "Brain" | "Puzzle" | "Arcade" | "Sports";
export type GameSlug = "memory-match" | "brain-battle" | "stack-it" | "charity-penalty" | "reflex-rush";
export type ScoreDirection = "higher" | "lower";
export type ScoreRule = { min: number; max: number; unit: string; direction: ScoreDirection; how: string };
export type GameDefinition = {
  slug: GameSlug;
  title: string;
  category: GameCategory;
  blurb: string;
  /** Original, game-specific artwork used by the hub and detail route. */
  artwork: string;
  artworkAlt: string;
  /** Existing interactive mechanics surfaced as scannable feature labels. */
  features: string[];
  howToPlay: string[];
  controls: string;
  scoreRule: ScoreRule;
};
