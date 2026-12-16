import type { SvgIconComponent } from "@mui/icons-material";
import TravelExploreRounded from "@mui/icons-material/TravelExploreRounded";
import SwapHorizRounded from "@mui/icons-material/SwapHorizRounded";
import InterestsRounded from "@mui/icons-material/InterestsRounded";
import MapRounded from "@mui/icons-material/MapRounded";
import ChecklistRounded from "@mui/icons-material/ChecklistRounded";
import PaymentsRounded from "@mui/icons-material/PaymentsRounded";

export interface StarterOption {
  id: string;
  label: string;
  /** Short helper line shown under the label. */
  hint: string;
  /** Prompt seeded into the composer when the option is chosen. */
  prompt: string;
  Icon: SvgIconComponent;
}

/**
 * Entry points for people who don't know where to begin. Each maps to a product
 * capability (see docs/product/03-epics-and-features.md) and seeds the composer
 * with a natural first message rather than sending anything on its own.
 */
export const STARTER_OPTIONS: StarterOption[] = [
  {
    id: "explore",
    label: "Explore a career",
    hint: "Learn what a job is really like",
    prompt: "I'd like to explore a career. Can you help me understand what it involves?",
    Icon: TravelExploreRounded,
  },
  {
    id: "transition",
    label: "Transition from another career",
    hint: "Find roles that build on what you know",
    prompt: "I'm thinking about changing careers. Where could my experience take me?",
    Icon: SwapHorizRounded,
  },
  {
    id: "fit",
    label: "Find my ideal fit",
    hint: "Match careers to your interests",
    prompt: "Help me find careers that fit my interests and strengths.",
    Icon: InterestsRounded,
  },
  {
    id: "plan",
    label: "Build my career plan",
    hint: "See the steps to get there",
    prompt: "Help me build a plan to reach a career I'm aiming for.",
    Icon: MapRounded,
  },
  {
    id: "requirements",
    label: "See career requirements",
    hint: "Education, skills and training needed",
    prompt: "What education, skills and training does a career typically require?",
    Icon: ChecklistRounded,
  },
  {
    id: "pay",
    label: "Compare pay",
    hint: "See and compare typical wages",
    prompt: "Can you show me typical pay for a career and how it compares to others?",
    Icon: PaymentsRounded,
  },
];
