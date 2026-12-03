/** The opening logo lives in index.html, so it shows before any script arrives. The page tells it when it may leave: 1 = something to show, 2 = everything is ready. */
type Boot = { ready: (n: 1 | 2) => void; drawn: Promise<void> };
const boot = (globalThis as { __boot?: Boot }).__boot; // missing while the first screen is written at build time
export const bootReady = (n: 1 | 2) => boot?.ready(n);
/** Resolves once the logo has drawn itself, so heavy work never makes it stutter. */
export const bootDrawn = boot?.drawn ?? Promise.resolve();
