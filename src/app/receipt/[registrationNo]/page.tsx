import {notFound} from "next/navigation";
import {db} from "@/lib/db";
export const dynamic="force-dynamic";
export default async function Receipt({params}:{params:Promise<{registrationNo:string}>}){
 const {registrationNo}=await params;const r=await db.registration.findUnique({where:{registrationNo}});
 if(!r||r.paymentStatus!=="PAID")notFound();
 return <main className="wrap"><section className="panel"><div className="center"><h1>PAYMENT RECEIPT</h1><p className="muted">REGISTRATION FOR BALANGIR</p><span className="pill success">PAYMENT SUCCESSFUL</span></div><hr/><p><b>Receipt / Registration No:</b> {r.registrationNo}</p><p><b>Candidate Name:</b> {r.name}</p><p><b>Father's Name:</b> {r.fatherName}</p><p><b>Mother's Name:</b> {r.motherName}</p><p><b>Address:</b> {r.address}</p><p><b>Gender:</b> {r.gender}</p><p><b>Date of Birth:</b> {r.dateOfBirth.toISOString().slice(0,10)}</p><hr/><p><b>Amount Paid:</b> ₹5,000</p><p><b>Payment ID:</b> {r.paymentId}</p><p><b>Payment Date:</b> {r.paidAt?.toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})}</p><p className="muted">This receipt confirms payment status recorded by the payment gateway.</p><button className="btn" onClick={undefined as never}>Use your browser's Print → Save as PDF</button><script dangerouslySetInnerHTML={{__html:""}}/></section></main>;
}