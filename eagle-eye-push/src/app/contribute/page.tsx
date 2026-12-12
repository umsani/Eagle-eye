import type { Metadata } from "next";
import ContributionForm from "@/components/ContributionForm";
export const metadata: Metadata = {title:"Contribute"};
export default function ContributePage(){return <div className="page-wrap narrow"><div className="page-intro"><span className="eyebrow">TAKE PART</span><h1>Contribute to Eagle Eye</h1><p>Share a news tip, article, opinion, educational resource or video link. All submissions are reviewed by the editorial team before anything is published.</p></div><ContributionForm/></div>;}
