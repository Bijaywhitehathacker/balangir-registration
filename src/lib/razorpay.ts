import { createHmac, timingSafeEqual } from "node:crypto";
const base = "https://api.razorpay.com/v1";
export async function razorpayPost(path: string, body: unknown) {
  const id = process.env.RAZORPAY_KEY_ID, secret = process.env.RAZORPAY_KEY_SECRET;
  if (!id || !secret) throw new Error("Razorpay credentials are not configured");
  const auth = Buffer.from(`${id}:${secret}`).toString("base64");
  const res = await fetch(`${base}${path}`, {method:"POST", headers:{"Authorization":`Basic ${auth}`,"Content-Type":"application/json"}, body:JSON.stringify(body), cache:"no-store"});
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.description || "Payment provider request failed");
  return data;
}
export function validWebhook(raw: string, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  const a = Buffer.from(expected), b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a,b);
}