"use client";
import { useState } from "react";
const types=["News summary","Article","Opinion","Educational content","Video link","Correction or tip"];
export default function ContributionForm(){
 const [status,setStatus]=useState(""); const [busy,setBusy]=useState(false); const [type,setType]=useState(""); const needsSource=type==="News summary"||type==="Video link";
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setStatus("");const form=new FormData(e.currentTarget);const payload=Object.fromEntries(form.entries());
  try{const res=await fetch("/api/submissions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const data=await res.json();if(!res.ok)throw new Error(data.error||"Submission failed");setStatus("Thank you. Your contribution has been received for editorial review.");e.currentTarget.reset();setType("");}
  catch(err){setStatus(err instanceof Error?err.message:"Unable to submit right now.");}finally{setBusy(false);}
 }
 return <form className="contribution-form" onSubmit={submit}>
  <label>Your name<input name="name" required maxLength={100} placeholder="Name or pen name"/></label>
  <label>Email address<input name="email" type="email" required maxLength={254} placeholder="you@example.com"/></label>
  <label>Contribution type<select name="type" required value={type} onChange={e=>setType(e.target.value)}><option value="" disabled>Select a category</option>{types.map(t=><option key={t}>{t}</option>)}</select></label>
  <label>Headline or subject<input name="title" required maxLength={180} placeholder="What is your contribution about?"/></label>
  <label>Content<textarea name="content" required minLength={30} maxLength={12000} rows={8} placeholder="Write your summary, article, opinion or explain your tip..."/></label>
  <label>Original source or video link <span className="optional">{needsSource?"(required for this type)":"(optional)"}</span><input name="source_url" type="url" required={needsSource} maxLength={1000} placeholder="https://"/></label>
  <div className="hp-field" aria-hidden="true"><label>Leave this field empty<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
  <label className="consent"><input name="consent" type="checkbox" required value="yes"/> I confirm this is submitted in good faith and may be reviewed by Eagle Eye editors.</label>
  <button className="button button-dark" disabled={busy}>{busy?"Submitting…":"Send for editorial review"}</button>
  {status&&<p className="form-status" role="status">{status}</p>}
  <p className="form-disclaimer">Please do not submit passwords, private account details or sensitive personal records. Submission does not guarantee publication. Please read the <a href="/community-guidelines">contribution guidelines</a> and <a href="/privacy-policy">privacy policy</a>.</p>
 </form>;
}
