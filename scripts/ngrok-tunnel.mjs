/**
 * Starts an ngrok HTTPS tunnel to the local Next.js server (after wait-on ensures the port is open).
 * Requires NGROK_AUTHTOKEN — get one at https://dashboard.ngrok.com/get-started/your-authtoken
 *
 * Loads apps/web/.env then .env.local (same pattern as Next.js; local overrides).
 */
import { config } from "dotenv";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
import ngrok from "@ngrok/ngrok";

const appRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: resolve(appRoot, ".env") });
config({ path: resolve(appRoot, ".env.local"), override: true });

const port = Number(process.env.PORT || 3000);

if (!process.env.NGROK_AUTHTOKEN?.trim()) {
  console.error(
    "\n[ngrok] Missing NGROK_AUTHTOKEN. Add it to apps/web/.env or apps/web/.env.local:\n" +
      "  NGROK_AUTHTOKEN=your_token_from_https://dashboard.ngrok.com/get-started/your-authtoken\n",
  );
  process.exit(1);
}

const listener = await ngrok.forward({
  addr: port,
  authtoken_from_env: true,
});

const url = listener.url();
const webhookUrl = `${url.replace(/\/$/, "")}/api/webhooks/razorpay`;

console.log("\n");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("  Public base URL     ", url);
console.log("  Razorpay webhook URL", webhookUrl);
console.log("  Paste the webhook URL in Razorpay Dashboard (Test mode) → Webhooks.");
console.log("  Use the webhook secret from Razorpay as RAZORPAY_WEBHOOK_SECRET.");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

process.stdin.resume();
