/** Caller must already verify membership in the match. */
export function canShowMatchIdentity(viewer: string, player: string, optedIn: boolean): boolean {
  return viewer === player || optedIn === true;
}
