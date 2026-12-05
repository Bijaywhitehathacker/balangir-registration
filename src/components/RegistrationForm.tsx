 "use client";
import {useState} from "react";
export default function RegistrationForm(){
 const [busy,setBusy]=useState(false),[error,setError]=useState("");
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setError("");
  const form=new FormData(e.currentTarget); const payload=Object.fromEntries(form.entries());
  try{const r=await fetch("/api/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not register");location.href=`/payment/${d.registrationNo}`;}
  catch(err){setError(err instanceof Error?err.message:"Something went wrong");setBusy(false);}
 }
 return <form onSubmit={submit}>
 {([["name","Candidate Name","text"],["fatherName","Father's Name","text"],["motherName","Mother's Name","text"]] as const).map(([n,l,t])=><div className="field" key={n}><label>{l} *</label><input name={n} required maxLength={100}/></div>)}
 <div className="field"><label>Full Address *</label><textarea name="address" required maxLength={500}/></div>
 <div className="field"><label>Gender *</label><select name="gender" required defaultValue=""><option value="" disabled>Select gender</option><option>Male</option><option>Female</option><option>Other</option></select></div>
 <div className="field"><label>Date of Birth *</label><input type="date" name="dateOfBirth" required max={new Date().toISOString().slice(0,10)}/></div>
 <label className="muted"><input type="checkbox" required/> I confirm the information is accurate and agree to the published registration, privacy and refund terms.</label>
 {error&&<p className="error">{error}</p>}<p><button className="btn" disabled={busy}>{busy?"Please wait…":"SUBMIT REGISTRATION"}</button></p>
 </form>;
}