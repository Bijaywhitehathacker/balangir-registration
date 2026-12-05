import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
const key = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters");
  return new TextEncoder().encode(s);
};
export async function createAdminSession() {
  const token = await new SignJWT({role:"admin"}).setProtectedHeader({alg:"HS256"}).setIssuedAt().setExpirationTime("8h").sign(key());
  (await cookies()).set("balangir_admin", token, {httpOnly:true, secure:process.env.NODE_ENV==="production", sameSite:"strict", path:"/", maxAge:8*60*60});
}
export async function isAdmin() {
  const token = (await cookies()).get("balangir_admin")?.value;
  if (!token) return false;
  try { const {payload} = await jwtVerify(token,key()); return payload.role === "admin"; } catch { return false; }
}