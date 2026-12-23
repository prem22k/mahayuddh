/**
 * Progress on every lesson lives in primer_progress. A pattern uses its own slug there; a course
 * lesson uses learn-<track>-<lesson>.
 */
export const PATTERNS = "patterns";
export const learnKey = (track: string, lesson: string) => (track === PATTERNS ? lesson : `learn-${track}-${lesson}`);
export const lessonHref = (track: string, lesson: string) => (track === PATTERNS ? `/primers/${lesson}` : `/learn/${track}/${lesson}`);

/** A chapter's name in an address: "How fast is it?" is #how-fast-is-it. */
export const chapterId = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const KEY = "mahayuddh_course";

/** The course last opened on this device, so Learn opens there again. */
export function saveCourse(slug: string) {
  try {
    localStorage.setItem(KEY, slug);
  } catch {
    // Not remembered; Learn opens on the first course.
  }
}
export function readCourse(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
