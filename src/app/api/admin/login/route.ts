import {NextResponse} from "next/server";
import {createAdminSession} from "@/lib/session";
import {scryptSync,timingSafeEqual} from "node:crypto";
export async function POST(req:Request){
 const {password}=await req.json();const stored=process.env.ADMIN_PASSWORD_HASH||"";
 // Hash format: scrypt$<salt hex>$<derived-key hex>
 const [scheme,salt,hash]=stored.split("$");
 if(scheme!=="scrypt"||!salt||!hash)return NextResponse.json({error:"Admin password not configured"},{status:503});
 const actual=scryptSync(String(password||""),salt,32);const expected=Buffer.from(hash,"hex");
 if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return NextResponse.json({error:"Unauthorized"},{status:401});
 await createAdminSession();return NextResponse.json({ok:true});
}