"use client";

import { useState } from "react";
import type { configuredProperty } from "@/lib/property";

type Property = NonNullable<ReturnType<typeof configuredProperty>>;

function answer(question: string, property: Property) {
  const text = question.toLowerCase().replace(/[?.!]+$/, "").trim()
    .replace(/\s+/g, " ").replace(/^(what|when)['’]s /, "$1 is ");
  const time = /^(?:(?:what time|when) (?:is|can (?:i|we)) |what is )?(?:the |your )?check[ -]?(in|out)(?: time)?$/.exec(text);
  if (time) return time[1] === "in" ? property.checkIn : property.checkOut;
  if (/^(amenities|what amenities (are available|do you have|do you offer))$/.test(text)) return property.amenities;
  if (/^(location|where are you located|where is the hotel)$/.test(text)) return property.location;
  if (text === "guest notes") return property.notes;
  return "";
}

export default function Concierge({ property }: { property: Property }) {
  const [input, setInput] = useState("");
  const [question, setQuestion] = useState("");
  const reply = answer(question, property);
  const phone = property.phone.replace(/[^+\d]/g, "");
  const prompts = ["What time is check-in?", "What time is checkout?", "What amenities are available?", "Where are you located?", "Guest notes"];
  return (
    <main className="mx-auto max-w-xl px-5 py-12 text-stone-100">
      <p className="text-sm text-amber-300">Guest information</p>
      <h1 className="my-4 font-serif text-4xl">{property.hotelName}</h1>
      <p className="text-stone-300">Check published details here. For requests or reservations, contact the front desk directly.</p>
      <div className="my-6 flex flex-wrap gap-2">
        {prompts.filter(prompt => answer(prompt, property)).map(prompt => (
          <button key={prompt} className="rounded-full border border-stone-600 px-4 py-2 hover:bg-stone-800"
            onClick={() => { setQuestion(prompt); setInput(""); }}>
            {prompt}
          </button>
        ))}
      </div>
      <form className="flex gap-2" onSubmit={event => {
        event.preventDefault();
        setQuestion(input.trim());
        setInput("");
      }}>
        <input className="min-w-0 flex-1 rounded-lg border border-stone-600 bg-stone-900 px-3 py-3"
          aria-label="Question about your stay" placeholder="Ask about your stay" maxLength={1500}
          value={input} onChange={event => setInput(event.target.value)} />
        <button className="rounded-lg bg-amber-300 px-5 text-stone-950 disabled:opacity-60" disabled={!input.trim()}>Ask</button>
      </form>
      <div role="status" className="my-6 break-words">
        {question && <>
          <p className="mb-2 text-stone-400">{question}</p>
          <p className="whitespace-pre-wrap text-lg">{reply || "In an emergency, move to safety and call local emergency services immediately. For other requests, contact the front desk directly. No request has been submitted."}</p>
        </>}
      </div>
      {(!question || reply) && <p className="mb-4 text-stone-300">In an emergency, move to safety and call local emergency services immediately. This page cannot dispatch help.</p>}
      <a className="text-amber-300 underline" href={`tel:${phone}`}>Call the front desk · {property.phone}</a>
    </main>
  );
}
