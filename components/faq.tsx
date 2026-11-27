"use client";

import { useState } from "react";

const ITEMS = [
  {
    question: "How does a job get filled?",
    answer:
      "You post the city, the date, and the budget. A photographer sends a price and a note. You accept one proposal.",
  },
  {
    question: "Can I browse photographers without an account?",
    answer:
      "The public site is open. The directory list opens after you sign in. A link to one profile still loads without an account.",
  },
  {
    question: "How is the job paid?",
    answer:
      "Notes on a job are live, so you can arrange the shoot. You pay each other the agreed price. Nothing is charged on this site.",
  },
  {
    question: "What belongs in the brief?",
    answer: "The shoot, the city, the date, and the budget. A clear brief is what a photographer prices.",
  },
  {
    question: "Can I apply for a loan?",
    answer:
      "Yes. Gear, studio, assignment float, business, personal, wedding, and home requests are on the loans page. Filing one does not approve it or move any money.",
  },
] as const;

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="home-faq" aria-labelledby="home-faq-title">
      <div className="home-faq-intro">
        <h2 id="home-faq-title">
          Before you
          <br />
          <em>post.</em>
        </h2>
      </div>
      <div className="home-faq-list">
        {ITEMS.map((item, index) => {
          const expanded = open === index;
          return (
            <article className="home-faq-item" key={item.question}>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : index)}
              >
                <span className="home-faq-number">0{index + 1}</span>
                <span>{item.question}</span>
                <span className="home-faq-toggle" aria-hidden="true">
                  {expanded ? "–" : "+"}
                </span>
              </button>
              <div className="home-faq-answer" hidden={!expanded}>
                <p>{item.answer}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
