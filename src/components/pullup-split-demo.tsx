"use client";
import { useState } from "react";
import { Minus, Plus, ReceiptIndianRupee } from "lucide-react";

const total = 240000;
const format = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });
export function PullupSplitDemo() {
  const [people, setPeople] = useState(4);
  const base = Math.floor(total / people);
  const remainder = total % people;
  return (
    <div className="v3-demo v3-split-demo">
      <div className="v3-demo-top"><span>Try a sample split</span><ReceiptIndianRupee aria-hidden="true" /></div>
      <div className="v3-demo-title"><h3>Weekend food bill</h3><p>Equal split · {format.format(total / 100)} total</p></div>
      <div className="v3-split-control">
        <span>People</span>
        <button type="button" aria-label="Remove one person" disabled={people <= 2} onClick={() => setPeople(n => Math.max(2,n-1))}><Minus aria-hidden="true" size={18}/></button>
        <strong aria-live="polite">{people}</strong>
        <button type="button" aria-label="Add one person" disabled={people >= 8} onClick={() => setPeople(n => Math.min(8,n+1))}><Plus aria-hidden="true" size={18}/></button>
      </div>
      <div className="v3-split-total" aria-live="polite"><span>Share per person</span><strong key={people}>{format.format(base / 100)}{remainder > 0 ? "–" + format.format((base+1)/100) : ""}</strong></div>
      <div className="v3-split-people">{Array.from({length:people},(_,i)=><span key={i} aria-label={`Person ${i+1}: ${format.format((base + Number(i < remainder))/100)}`}>{i+1}</span>)}</div>
      <p className="v3-demo-note">Illustrative calculation only. No payment is initiated.</p>
    </div>
  );
}
