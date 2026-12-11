# Guest mode architecture

The journey, Student Unit and competition explicitly distinguish authenticated requests from anonymous requests. The existing verified APIs keep their authorization and ownership rules. Financial Statements chooses local or authenticated persistence using the session boundary and existing server endpoints. Guest mode is practice in the browser. A locally accepted answer has no authority to alter an account, evidence, CV history, or official competition result.

Versioned storage separates guest Student Unit, statements, free Foundations, Excel and Account City review data. Existing cloud hydration owns authenticated data. The new browser keys are outside the existing legacy import. No automatic promotion of guest results or new migration is included. Existing local career profile data follows the application's existing optional import flow and validation boundaries.

The guest CV renderer processes a limited JSON document and shares the account export renderer. It has no account lookup or dynamic document fetching. PDF/DOCX are created in memory for that request. The guest UI omits credentials on export. Server responses use private no-store. The demo employer UI has static fictional data and no contact or employer API calls.

No deployment configuration, auth middleware, session cookies, Prisma schema, account identifiers or saved records were changed. Revert the isolated preview branch to roll back the feature. Because guest data is additive, the earlier build can ignore the new browser keys without a database rollback.
