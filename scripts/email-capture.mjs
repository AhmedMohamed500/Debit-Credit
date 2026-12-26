// Test preload: replaces the email provider with a local file.
import { appendFileSync } from "node:fs";
const original = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : (input.url ?? String(input));
  if (!url.startsWith("https://api.resend.com/")) return original(input, init);
  const message = JSON.parse(init.body);
  if (message.to[0].startsWith("outage-"))
    return new Response("{}", { status: 500 });
  appendFileSync(
    process.env.EMAIL_CAPTURE_FILE,
    JSON.stringify(message) + "\n",
  );
  return new Response('{"id":"local"}', { status: 200 });
};
