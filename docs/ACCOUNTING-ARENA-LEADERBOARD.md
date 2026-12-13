# Competition and leaderboard

The canonical URL is `/{locale}/competition`. Its internal views are Overview, Individual Practice, Official Competition, Leaderboard and My Results. A saved ranking link lands on the leaderboard view. The same shell presents guest practice and authorized official functions.

- Individual Practice reuses the four supported cases and their scoring rubric. Repeated attempts are practice and the latest score and available dimensions are shown within the current page session.
- The existing server matchmaking stays in the official view. It retains its league selection, queue, signed-in access, outcome calculation and submission restrictions.
- The existing weekly server endpoint supplies ordered points and completed challenges for the learner’s league. The UI assigns shared positions for equal points and uses configured display names and initials. Only actual rows render, and the podium appears with at least three identifiable participants. The API remains the source for ordering and scoring.
- Recent matches in My Results are owned match records. Scores come from the selected match and respect the server’s visibility rules. Practice result meters use the accuracy and judgment dimensions returned by the existing rubric.
- The Excel learning ranking remains opt-in and retains its own account setting and rules.

Sources in the repository include `lib/server/competition/service.ts`, `lib/local-competition/v2.ts` and the Competition components. [Championship roadmap](ACCOUNTING-CHAMPIONSHIP-ROADMAP.md)
