import {NextResponse} from "next/server";
import {db} from "@/lib/db";
import {validWebhook} from "@/lib/razorpay";
export async function POST(req:Request){
 const raw=await req.text();const sig=req.headers.get("x-razorpay-signature")||"";
 if(!validWebhook(raw,sig))return NextResponse.json({error:"Invalid signature"},{status:400});
 const event=JSON.parse(raw);
 if(event.event==="qr_code.credited"){
  const payment=event.payload?.payment?.entity;const qr=event.payload?.qr_code?.entity;
  if(payment?.status==="captured" && payment?.captured===true && payment?.amount===Number(process.env.REGISTRATION_FEE_PAISE||500000) && qr?.id){
   const reg=await db.registration.findFirst({where:{qrCodeId:qr.id}});
   if(reg && reg.paymentStatus!=="PAID"){
    await db.registration.update({where:{id:reg.id},data:{paymentStatus:"PAID",paymentId:payment.id,paidAt:new Date((payment.created_at||Math.floor(Date.now()/1000))*1000)}});
   }
  }
 }
 return NextResponse.json({received:true});
}