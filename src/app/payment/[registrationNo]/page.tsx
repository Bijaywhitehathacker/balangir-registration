import {notFound} from "next/navigation";
import {db} from "@/lib/db";
export const dynamic="force-dynamic";
export default async function PaymentPage({params}:{params:Promise<{registrationNo:string}>}){
 const {registrationNo}=await params;const r=await db.registration.findUnique({where:{registrationNo}});
 if(!r)notFound();
 if(r.paymentStatus==="PAID")return <main className="wrap"><section className="panel center"><h1>Payment Successful</h1><p>Registration {r.registrationNo}</p><a href={`/receipt/${r.registrationNo}`}>View / Download Receipt</a></section></main>;
 return <main className="wrap"><section className="panel center"><h1>Complete Your Payment</h1><p>Registration No: <b>{r.registrationNo}</b></p><h2>₹5,000</h2>{r.qrDataUrl?<img className="qr" src={r.qrDataUrl} alt="Unique UPI payment QR code"/>:<p>QR code unavailable. Contact support.</p>}<p>Scan this unique QR code using a UPI app and pay exactly ₹5,000.</p><span className="pill">PAYMENT PENDING</span><p className="muted">This page updates after the payment provider confirms your payment. Do not share your QR code.</p><meta httpEquiv="refresh" content="8"/></section></main>;
}