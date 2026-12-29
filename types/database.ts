import type { LessonBlock, LessonLevel } from "@/content/primers/types";
import type { RecapBody } from "@/lib/recap";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Difficulty = "Easy" | "Medium" | "Hard";
export type SuggestionStatus = "pending" | "completed" | "dismissed";
export type ResourceCategory = "Template" | "Interview Log" | "Cheat Sheet" | "Article";
export type TriState = "solved" | "attempted" | "unsolved";

export interface Profile {
  id: string;
  username: string;
  leetcode_username: string | null;
  /** When the owner proved control of leetcode_username with a profile code; null = self-reported. */
  leetcode_verified_at: string | null;
  avatar_url: string | null;
  active_squad_id: string | null;
  contest_rating: number | null;
  global_rank: number | null;
  streak: number;
  total_easy: number;
  total_medium: number;
  total_hard: number;
  contest_attended: number;
  contest_global_rank: number | null;
  contest_top_percentage: number | null;
  last_synced_at: string | null;
  leetcode_session_encrypted: string | null;
  leetcode_session_synced_at: string | null;
  created_at: string;
  /** Own profile only (OWN_PROFILE_COLUMNS): first-run setup done or skipped. */
  onboarded_at?: string | null;
  /** Own profile only: walkthrough finished or dismissed. */
  tour_completed_at?: string | null;
}

export interface CustomList {
  id: string;
  slug: string;
  title: string;
  emoji: string;
  description: string | null;
  is_curated: boolean;
  created_by: string | null;
  created_at: string;
  problems_count?: number;
  /** The squads it's shared with that you're in, and who shared it. */
  squads?: { id: string; name: string; by: string }[];
}

export interface ListProblem {
  id: string;
  list_id: string;
  title: string;
  title_slug: string;
  difficulty: Difficulty;
  category: string;
  order_index: number;
  /** Where the question is, for one that isn't on LeetCode. */
  url?: string | null;
}

export interface UserProblemStatus {
  id: string;
  user_id: string;
  problem_slug: string;
  status: "solved" | "attempted";
  solved_at: string;
}

export interface Suggestion {
  id: string;
  from_user: string;
  to_user: string;
  problem_slug: string;
  problem_title: string;
  difficulty: Difficulty;
  /** Legacy column, kept in sync with `message` by a DB trigger. */
  note: string | null;
  /** v2 free-text from sender to recipient (plan Step 10). */
  message: string | null;
  status: SuggestionStatus;
  sender_time_sec: number | null;
  beat_time: boolean;
  deadline_at: string | null;
  parent_id: string | null;
  spoiler: boolean;
  /** Set when the recipient takes the challenge on. */
  accepted_at: string | null;
  /** Last reminder nudge; throttled to once per 24h. */
  reminded_at: string | null;
  created_at: string;
  completed_at: string | null;
  from_profile?: Profile;
  to_profile?: Profile;
}

/** Chain state derived from status + deadline (plan Step 17). */
export type ChainState = "active" | "completed" | "broken" | "timed_out";

export interface SharedResource {
  id: string;
  title: string;
  category: ResourceCategory;
  content: string;
  external_url: string | null;
  author_id: string | null;
  visibility: ResourceVisibility;
  squad_id: string | null;
  fork_of: string | null;
  /** Maintained by trigger (Loop C, Bible §47). */
  fork_count: number;
  created_at: string;
  author_profile?: Profile;
}

export type NoteVisibility = "private" | "squad" | "public";
/** Vault is shared-only: no private vault rows (Bible §16). */
export type ResourceVisibility = "squad" | "public";
/** Onboarding intent signal (plan Step 3). Not a skill assessment. */
export type Objective = "internship" | "fulltime" | "consistency";

export interface NotebookNote {
  id: string;
  owner_id: string;
  folder: string | null;
  pattern_tags: string[];
  problem_slug: string | null;
  title: string;
  body_md: string;
  visibility: NoteVisibility;
  squad_id: string | null;
  fork_of: string | null;
  fork_from: string | null;
  created_at: string;
  updated_at: string;
  owner?: Profile;
}

export interface NoteShare {
  id: string;
  note_id: string;
  shared_with: string;
  can_edit: boolean;
  created_at: string;
}

/** List-view shape: body_md excluded for lightweight lists (Bible §65). */
export type NotebookNoteSummary = Omit<NotebookNote, "body_md">;

export interface PushSubscriptionRecord {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  created_at: string;
}

export interface LeetCodeSubmission {
  title: string;
  titleSlug: string;
  timestamp: string;
}

export interface Problem {
  title_slug: string;
  title: string;
  difficulty: Difficulty;
  question_id: string;
  paid_only: boolean;
  topics: string[];
  updated_at: string;
}

export type SquadVisibility = "private" | "public";

export interface Squad {
  id: string;
  name: string;
  avatar_url: string | null;
  description: string | null;
  created_by: string | null;
  /** Members only: null when the viewer is not in the squad. */
  invite_code: string | null;
  /** Private: outsiders see the name and leaderboard rank only. */
  visibility: SquadVisibility;
  created_at: string;
  member_count?: number;
}

export interface SquadMember {
  squad_id: string;
  user_id: string;
  role: "admin" | "member";
  joined_at: string;
  last_active_at: string;
  profile?: Profile;
}

/** The I'm Stuck ladder (Step 18). Ordering matters: never answer above it. */
export type StuckLevel = "nudge" | "pattern" | "direction" | "full";
export type StuckVisibility = "squad" | "public";
export type StuckStatus = "open" | "helped" | "resolved";

export interface StuckRequest {
  id: string;
  user_id: string;
  problem_slug: string;
  battle_id: string | null;
  level: StuckLevel;
  visibility: StuckVisibility;
  squad_id: string | null;
  status: StuckStatus;
  last_reminded_at: string | null;
  created_at: string;
  author?: Profile;
  replies?: StuckReply[];
}

export interface StuckReply {
  id: string;
  request_id: string;
  author_id: string;
  level: StuckLevel;
  body_md: string;
  accepted: boolean;
  created_at: string;
  author?: Profile;
}

/** Action-oriented notifications (plan Step 23, Bible §36/§37). */
export type NotificationKind =
  | "challenge"
  | "challenge_completed"
  | "goal"
  | "revenge"
  | "recap"
  | "contest"
  // Wave D growth nudge: streak-at-risk, squad-solved-without-you, and the
  // 3/7/14-day lapsed digest. One kind for all three so the CHECK stays small;
  // the dedupe_key names the subtype. See migration 20261004000007.
  | "nudge"
  // A squad mate shared a question list with the squad.
  | "list";

export interface Notification {
  id: string;
  user_id: string;
  kind: NotificationKind;
  title: string;
  body: string | null;
  deep_link: string | null;
  actor_id: string | null;
  dedupe_key: string | null;
  read_at: string | null;
  created_at: string;
  actor?: Profile;
}

export interface SquadRecap {
  id: string;
  squad_id: string;
  week_start: string;
  week_end: string;
  /** Frozen projection. See lib/recap.ts for the shape. */
  body_json: RecapBody;
  generated_by: string | null;
  created_at: string;
}

/** Wall entries, appended by trigger. See migration 20261003000006. */
export interface SquadMilestone {
  id: string;
  squad_id: string;
  kind: MilestoneKind;
  title: string;
  detail: string | null;
  occurred_at: string;
}

export type MilestoneKind =
  | "first_member"
  | "first_challenge"
  | "first_solve"
  | "milestone_solves"
  | "milestone_solves_100"
  | "milestone_challenges"
  | "season_complete"
  | "goal_complete";

export interface SquadSeason {
  id: string;
  squad_id: string;
  name: string;
  objective: string | null;
  /** Measured target; null = text-only objective, render as before. */
  objective_target: number | null;
  /** Optional pattern scope for the measured target. */
  objective_pattern: string | null;
  starts_at: string;
  ends_at: string | null;
  status: "upcoming" | "active" | "complete";
  created_by: string | null;
  created_at: string;
}

export interface SquadGoal {
  id: string;
  squad_id: string;
  title: string;
  target_count: number;
  pattern: string | null;
  deadline: string | null;
  status: "active" | "completed";
  created_by: string | null;
  created_at: string;
  /** Progress counts solves from this date on (Step 19). */
  starts_at?: string | null;
  archived?: boolean;
}

export type BattleOutcome = "in_progress" | "solved" | "failed" | "abandoned";

export interface Battle {
  id: string;
  user_id: string;
  problem_slug: string;
  squad_id: string | null;
  started_at: string;
  ended_at: string | null;
  duration_sec: number | null;
  outcome: BattleOutcome;
  self_reported: boolean;
  evidence: "leetcode" | "none";
  scratchpad_md: string | null;
  confidence: number | null;
  created_at: string;
}

export type ProblemEventKind =
  | "attempted"
  | "solved"
  | "explained"
  | "revisited"
  | "challenge_completed"
  | "failed"
  | "stuck";

export interface ProblemEvent {
  id: string;
  user_id: string;
  problem_slug: string;
  kind: ProblemEventKind;
  battle_id: string | null;
  duration_sec: number | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export type ApproachVisibility = "private" | "squad" | "public";

export interface Primer {
  id: string;
  slug: string;
  pattern: string;
  title: string;
  recognize_when: string[];
  mental_model: string | null;
  template_md: string | null;
  complexity: string | null;
  mistakes: string[];
  starter_slugs: string[];
  author_id: string | null;
  visibility: "squad" | "public";
  squad_id: string | null;
  created_at: string;
  /** Position on the patterns roadmap; null for primers off the roadmap. */
  roadmap_order?: number | null;
  /** The full hand-written primer (content/primers/), or null for older and member-written ones. */
  content?: PrimerContentDoc | null;
}

export type PrimerCodeLang = "cpp" | "java" | "python";
export type PrimerCode = Record<PrimerCodeLang, string>;

/** public.primers.content, as scripts/primers-to-sql.mjs writes it. */
export interface PrimerContentDoc {
  version: 1;
  summary: string;
  prerequisites: string[];
  walkthrough: {
    problemSlug: string;
    input: string;
    /** Older content has neither; the page falls back to Sliding Window's wording. */
    intro?: string;
    columns?: [string, string, string];
    steps: { window: string; action: string; best: string }[];
    result: string;
  };
  template: { note: string; code: PrimerCode };
  variants: { name: string; when: string; idea: string; code: PrimerCode; problemSlug: string }[];
  complexity: { time: string; space: string; why: string };
  notThis: string[];
  ladder: { slug: string; tier: "warm-up" | "core" | "stretch"; note: string }[];
  /** The three-level lesson; missing on primers that haven't been rewritten yet. */
  levels?: Record<LessonLevel, LessonDoc>;
}

/** Content-file lesson blocks, with each snippet name replaced by its code. */
type WithCode<B> = B extends { code: string } ? Omit<B, "code"> & { code: PrimerCode } : B;
export type LessonBlockDoc = WithCode<LessonBlock>;
export interface LessonDoc {
  intro: string;
  blocks: LessonBlockDoc[];
}

export type ReviewReason = "failed" | "gap" | "weak_pattern" | "bookmark" | "low_confidence";

export interface ReviewItem {
  id: string;
  user_id: string;
  problem_slug: string;
  reason: ReviewReason;
  due_at: string;
  done_at: string | null;
  created_at: string;
}
export type FeedEventType =
  | "solved" | "streak" | "contest" | "suggested" | "completed"
  | "solve" | "teach" | "challenge" | "complete" | "improve"
  | "stuck" | "resource" | "squad_milestone"
  // Step 21: the one prose-authored feed object (§51). The body lives on the
  // discussion row; the feed only points at it (§64).
  | "discuss";

export interface FeedEvent {
  id: string;
  user_id: string;
  event_type: FeedEventType;
  problem_title: string | null;
  problem_slug: string | null;
  difficulty: Difficulty | string | null;
  squad_id: string | null;
  object_type: string | null;
  object_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  actor?: Profile;
  /** Embedded `actor:user_id (...)` widens to an array under generated types. */
  actor_profile?: Profile;
}

export interface Approach {
  id: string;
  user_id: string;
  problem_slug: string;
  pattern: string | null;
  core_idea: string;
  complexity_time: string | null;
  complexity_space: string | null;
  key_detail: string | null;
  edge_cases: string | null;
  mistakes: string | null;
  code: string | null;
  related_slugs: string[];
  visibility: ApproachVisibility;
  squad_id: string | null;
  fork_of: string | null;
  created_at: string;
  updated_at: string;
  author?: Profile;
  /** Embedded `author:user_id (...)` widens to an array under generated types. */
  author_profile?: Profile;
}
