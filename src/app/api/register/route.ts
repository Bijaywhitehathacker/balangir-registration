import {NextResponse} from "next/server";
import {z} from "zod";
import {db} from "@/lib/db";
import {razorpayPost} from "@/lib/razorpay";
import QRCode from "qrcode";
const schema=z.object({name:z.string().trim().min(2).max(100),fatherName:z.string().trim().min(2).max(100),motherName:z.string().trim().min(2).max(100),address:z.string().trim().min(8).max(500),gender:z.enum(["Male","Female","Other"]),dateOfBirth:z.string().date()});
export async function POST(req:Request){
 try{
  const data=schema.parse(await req.json()); const dob=new Date(`${data.dateOfBirth}T00:00:00.000Z`);
  if(dob>=new Date()) return NextResponse.json({error:"Date of birth must be in the past"}, {status:400});
  const registrationNo=`BAL-${Date.now().toString().slice(-8)}-${crypto.randomUUID().slice(0,4).toUpperCase()}`;
  const reg=await db.registration.create({data:{...data,dateOfBirth:dob,registrationNo}});
  try{
   const qr=await razorpayPost("/payments/qr_codes",{type:"upi_qr",name:`Balangir ${registrationNo}`,usage:"single_use",fixed_amount:true,payment_amount:Number(process.env.REGISTRATION_FEE_PAISE||500000),description:`Registration fee ${registrationNo}`,notes:{registration_no:registrationNo}});
   const qrDataUrl=await QRCode.toDataURL(qr.image_url || qr.short_url);
   await db.registration.update({where:{id:reg.id},data:{qrCodeId:qr.id,qrImageUrl:qr.image_url||qr.short_url,qrDataUrl}});
  }catch(e){await db.registration.delete({where:{id:reg.id}});throw e;}
  return NextResponse.json({registrationNo});
 }catch(e){const msg=e instanceof Error?e.message:"Invalid registration";return NextResponse.json({error:msg.includes("Razorpay")||msg.includes("credentials")?"Payment setup is not complete. Please contact the organiser.":msg},{status:400});}
}