"use client";

import { useState } from "react";
import { FAQ_ITEMS } from "@/lib/faq";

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
        {FAQ_ITEMS.map((item, index) => {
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
