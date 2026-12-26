/** One flag: has this device ever had a session? Picks the login page's tab. */
const KEY = "mahayuddh:signed-in-here";

export function rememberSignedInHere(): void {
  try {
    localStorage.setItem(KEY, "1");
  } catch {
    // Storage blocked: the login page just treats this device as new.
  }
}

export function hasSignedInHere(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}
