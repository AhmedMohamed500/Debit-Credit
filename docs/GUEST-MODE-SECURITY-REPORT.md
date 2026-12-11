# Guest mode security

Scope: access boundaries and data flows for guest practice, guest exports and the employer demo.

- Account-specific progress, official rankings, real employer records and CV operations continue through existing authenticated code.
- New local practice does not send scoring commands to authorized endpoints. The application grants no official skill evidence from the new exercise stores.
- The guest CV renderer checks same-origin browser metadata and content type. It caps incoming bytes, line counts, individual line length and per-process concurrent document generation. It accepts only submitted plain document text and render format.
- A guest-generated CV has no persistent server address. Data is used only to produce the download. There is no analytics upload.
- Real employer interactions keep authorization and candidate consent. Demo contact is a state update on the current page.
- Legacy guest-to-account import was not expanded. New completion stores are absent from its domain allowlist.

The guest browser checks confirmed PDF/DOCX/TXT export, rejection of cross-site requests, rejection of account identifiers, payload limits and the unavailability of account CV export without an account. The isolated authenticated browser run confirmed account switching did not leak saved progress and a second account could not see the first account's Level 6 work. Official competition and account export continued to work in that run.

Origin metadata mitigates cross-site browser misuse. Direct clients can still make bounded requests. Production infrastructure capacity and distributed abuse controls require verification with the deployment owner.
