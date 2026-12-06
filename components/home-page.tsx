"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { setMode } from "@/lib/mode";
import { HomeLoans } from "@/components/home-loans";
import "@/app/creatohire-landing.css";

export function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="ch-frame">
      <div className="site" id="top">
        <header className="nav">
          <Link className="brand" href="/" aria-label="PhotoGigs home">
            <span className="brand-mark" />
            <span>PhotoGigs</span>
          </Link>
          <nav
            className={`nav-links${menuOpen ? " open" : ""}`}
            id="navLinks"
            aria-label="Main navigation"
          >
            <a href="#talent" onClick={() => setMenuOpen(false)}>
              Find Talent
            </a>
            <a href="#work" onClick={() => setMenuOpen(false)}>
              Find Work
            </a>
            <a href="#categories" onClick={() => setMenuOpen(false)}>
              Categories
            </a>
            <a href="#how" onClick={() => setMenuOpen(false)}>
              How it Works
            </a>
            <a href="#business" onClick={() => setMenuOpen(false)}>
              For Business
            </a>
            <a href="#loans" onClick={() => setMenuOpen(false)}>
              Loans
            </a>
          </nav>
          <div className="nav-actions">
            <Link href="/login">Log in</Link>
            <Link href="/signup" className="button">
              Sign up
            </Link>
          </div>
          <button
            type="button"
            className="menu-toggle"
            aria-label="Open navigation"
            aria-expanded={menuOpen}
            aria-controls="navLinks"
            onClick={() => setMenuOpen((v) => !v)}
          >
            ☰
          </button>
        </header>

        <section className="hero" id="talent">
          <div className="hero-copy">
            <p className="eyebrow">Freelance. Create. Grow.</p>
            <h1>
              Hire Top
              <br />
              <span className="circled">Creative</span> Talent
            </h1>
            <p className="intro">
              Find photographers, filmmakers, content creators, models, designers and the people who
              bring good ideas to life — all in one place.
            </p>
            <div className="hero-actions">
              <Link className="button" href="/signup?type=business" onClick={() => setMode("business")}>
                Hire Talent <span className="arrow">→</span>
              </Link>
              <Link className="button light" href="/browse">
                Find Work
              </Link>
            </div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="orb" />
            <img
              className="person"
              src="/images/hero-photographer.png"
              alt=""
            />
          </div>
          <div className="floating-card">
            <div className="card-heading">
              <span className="card-kicker">THE CREATIVE NETWORK</span>
              <span className="card-live">
                <i /> Discover talent
              </span>
            </div>
            <div className="skills">
              <div className="skill">
                <span className="skill-icon">◎</span>Photography
              </div>
              <div className="skill">
                <span className="skill-icon">▷</span>Film & video
              </div>
              <div className="skill">
                <span className="skill-icon">✳</span>Content creators
              </div>
              <div className="skill">
                <span className="skill-icon">✎</span>Models & design
              </div>
            </div>
            <div className="card-footer">
              <span>Find your next collaborator</span>
              <span className="card-arrow">↗</span>
            </div>
          </div>
          <svg className="curve" viewBox="0 0 700 150" fill="none" aria-hidden="true">
            <path
              d="M-15 115 C150 115 190 120 280 96 S390 2 450 18 S560 92 715 112"
              stroke="#779c98"
              strokeWidth="1.4"
            />
          </svg>
          <div className="hero-proof">
            <div className="proof-item">
              <strong>One brief</strong>
              <span>Tell people what you need</span>
            </div>
            <div className="proof-item">
              <strong>Many offers</strong>
              <span>Compare proposals</span>
            </div>
            <div className="proof-item">
              <strong>One yes</strong>
              <span>Choose the right fit</span>
            </div>
          </div>
          <div className="hero-note">
            Make good work happen <b>⟶</b>
          </div>
        </section>

        <section className="section category-section" id="categories">
          <div className="section-head">
            <div>
              <p className="kicker">01 / Find your people</p>
              <h2>
                Every kind of creative.
                <br />
                <em>One place to connect.</em>
              </h2>
            </div>
            <p className="section-lead">
              From a one-day shoot to a full campaign, discover independent talent across the
              creative industry.
            </p>
          </div>
          <div className="category-grid">
            <Link className="category-card" href="/browse">
              <img
                src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=85"
                alt="Camera lens close-up"
                loading="lazy"
              />
              <span className="index">01 / PEOPLE</span>
              <div>
                <h3>Photographers</h3>
                <span>Portrait · Wedding · Product</span>
              </div>
            </Link>
            <Link className="category-card" href="/browse">
              <img
                src="https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=900&q=85"
                alt="Video edit timeline"
                loading="lazy"
              />
              <span className="index">02 / MOTION</span>
              <div>
                <h3>Filmmakers</h3>
                <span>Video · Events · Commercial</span>
              </div>
            </Link>
            <Link className="category-card" href="/browse">
              <img
                src="https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=900&q=85"
                alt="Stylus sketching on a tablet"
                loading="lazy"
              />
              <span className="index">03 / CULTURE</span>
              <div>
                <h3>Models & Creators</h3>
                <span>Influencers · UGC · Talent</span>
              </div>
            </Link>
            <Link className="category-card" href="/browse">
              <img
                src="https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=900&q=85"
                alt="Design tools and color work"
                loading="lazy"
              />
              <span className="index">04 / IDEAS</span>
              <div>
                <h3>Designers</h3>
                <span>Brand · Graphic · Digital</span>
              </div>
            </Link>
          </div>
          <div className="category-more">
            <span className="tag">Editors</span>
            <span className="tag">Writers</span>
            <span className="tag">Social managers</span>
            <span className="tag">Music and audio</span>
            <span className="tag">And more on the board</span>
          </div>
        </section>

        <section className="section talent-preview" id="directory">
          <div className="section-head">
            <div>
              <p className="kicker">02 / Meet the talent</p>
              <h2>
                Real profiles.
                <br />
                <em>Real rates.</em>
              </h2>
            </div>
            <p className="section-lead">
              Browse creators who have joined PhotoGigs. City, craft and rate sit on the profile —
              no invented sample people here.
            </p>
          </div>
          <div className="hero-actions" style={{ marginTop: 8 }}>
            <Link className="button" href="/talent">
              Browse creators <span className="arrow">→</span>
            </Link>
            <Link className="button light" href="/signup?type=talent">
              Create your profile
            </Link>
          </div>
        </section>

        <section className="section how-section" id="how">
          <div className="section-head">
            <div>
              <p className="kicker">02 / A simple process</p>
              <h2>
                A brief. A few offers.
                <br />
                <em>The right yes.</em>
              </h2>
            </div>
            <p className="section-lead">
              No complicated hiring process. Make the requirement clear, hear from interested talent
              and choose the person who fits.
            </p>
          </div>
          <div className="steps">
            <article className="step">
              <span className="step-no">01 — CLIENT</span>
              <h3>Post your brief</h3>
              <p>
                Describe the work, location, date and budget. Add the details a creative needs to
                quote accurately.
              </p>
            </article>
            <article className="step">
              <span className="step-no">02 — TALENT</span>
              <h3>Send a proposal</h3>
              <p>
                Interested professionals respond with their price, a short note and relevant work or
                portfolio.
              </p>
            </article>
            <article className="step">
              <span className="step-no">03 — BOTH</span>
              <h3>Choose your match</h3>
              <p>
                Review the offers, connect with the right person and agree on the project details
                together.
              </p>
            </article>
          </div>
        </section>

        <section className="section opportunities" id="work">
          <div className="section-head">
            <div>
              <p className="kicker">03 / Work worth showing up for</p>
              <h2>
                Find your next
                <br />
                <em>creative opportunity.</em>
              </h2>
            </div>
            <p className="section-lead">
              Open briefs live on the board with city, date, category and budget written by the
              client — not sample listings.
            </p>
          </div>
          <div className="hero-actions">
            <Link className="button" href="/browse">
              Browse open jobs <span className="arrow">→</span>
            </Link>
            <Link className="button light" href="/work/new">
              Post a brief
            </Link>
          </div>
        </section>

        <section className="section split-section" id="creator">
          <div className="split-copy">
            <p className="kicker">04 / For creative talent</p>
            <h2>
              Your work deserves
              <br />
              <em>to get discovered.</em>
            </h2>
            <p>
              Make a profile that puts your craft, location, rates and best work in one place. Find
              briefs that fit your skills and send a proposal when the project feels right.
            </p>
            <ul className="feature-list">
              <li>
                <span className="check">✓</span>
                <span>Showcase your portfolio and the kind of work you take on</span>
              </li>
              <li>
                <span className="check">✓</span>
                <span>Add your city, availability and starting rate</span>
              </li>
              <li>
                <span className="check">✓</span>
                <span>Discover projects and respond with a clear proposal</span>
              </li>
            </ul>
            <Link
              className="button"
              href="/signup?type=talent"
              onClick={() => setMode("talent")}
            >
              Create your profile <span className="arrow">→</span>
            </Link>
          </div>
          <div className="image-stack">
            <img
              src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1200&q=88"
              alt="Mixing desk in a production studio"
              loading="lazy"
            />
            <div className="image-caption">
              <small>YOUR CRAFT / YOUR PROFILE</small>
              <strong>Let the work speak.</strong>
            </div>
          </div>
        </section>

        <section className="section business-section" id="business">
          <div className="section-head">
            <div>
              <p className="kicker">05 / For businesses & teams</p>
              <h2>
                Bring the right people
                <br />
                into your next project.
              </h2>
            </div>
            <p className="section-lead">
              From independent founders to agencies and production teams, find creative partners for
              the work you need done.
            </p>
          </div>
          <div className="business-grid">
            <article className="business-card">
              <span>01 / BRANDS</span>
              <h3>Campaigns & content</h3>
              <p>
                Find photographers, models, UGC creators and editors for launches and social
                campaigns.
              </p>
            </article>
            <article className="business-card">
              <span>02 / EVENTS</span>
              <h3>People on the day</h3>
              <p>Hire event photographers, videographers, makeup artists and production crew.</p>
            </article>
            <article className="business-card">
              <span>03 / STUDIOS & AGENCIES</span>
              <h3>Build your crew</h3>
              <p>
                Find specialists for hospitality, retail, editorial, product shoots and ongoing
                creative work.
              </p>
            </article>
          </div>
          <div style={{ marginTop: 30 }}>
            <Link className="button" href="/signup?type=business" onClick={() => setMode("business")}>
              Post a project <span className="arrow">→</span>
            </Link>
          </div>
        </section>

        <section className="section trust-section">
          <div className="section-head">
            <div>
              <p className="kicker">06 / Clear from the start</p>
              <h2>
                Good work starts
                <br />
                <em>with clear expectations.</em>
              </h2>
            </div>
            <p className="section-lead">
              Make the important details visible before anyone commits to a project.
            </p>
          </div>
          <div className="trust-grid">
            <article className="trust-item">
              <strong>Know the brief</strong>
              <p>
                Project scope, city, date and budget help talent decide whether the opportunity is
                right for them.
              </p>
            </article>
            <article className="trust-item">
              <strong>See the proposal</strong>
              <p>
                Compare each person&apos;s quoted price and note, then follow up on the details that
                matter.
              </p>
            </article>
            <article className="trust-item">
              <strong>Agree together</strong>
              <p>
                Confirm deliverables, timelines, usage rights and payment terms directly before work
                begins.
              </p>
            </article>
          </div>
        </section>

        <Suspense fallback={<section className="section loan-landing" id="loans" />}>
          <HomeLoans />
        </Suspense>

        <section className="section faq-section" id="faq">
          <div className="faq-wrap">
            <div>
              <p className="kicker">08 / Good to know</p>
              <h2>
                Questions,
                <br />
                <em>answered.</em>
              </h2>
              <p className="section-lead">A few basics about how the creative hiring process works.</p>
            </div>
            <div className="faq-list">
              <details open>
                <summary>How does a project get filled?</summary>
                <p>
                  A client posts the project brief with the location, date, budget and requirements.
                  Interested talent can respond with a price and a note. The client reviews the
                  proposals and chooses who to work with.
                </p>
              </details>
              <details>
                <summary>Who can create a profile?</summary>
                <p>
                  Photographers, videographers, models, content creators, designers, editors,
                  stylists, makeup artists, performers and other creative professionals can be
                  represented on the platform.
                </p>
              </details>
              <details>
                <summary>What should I include in a project brief?</summary>
                <p>
                  Describe the deliverables, location, date or schedule, budget range, creative
                  direction and any experience or equipment requirements.
                </p>
              </details>
              <details>
                <summary>Can I apply for a loan from the homepage?</summary>
                <p>
                  Yes. The Loans section on this page lets you fill a request. You need a PhotoGigs
                  account to file it — after sign-in you return to the same form with your draft.
                  Filing is not an approval.
                </p>
              </details>
              <details>
                <summary>How are payments handled?</summary>
                <p>
                  Before accepting a proposal, both sides should agree on the payment schedule,
                  deliverables, cancellation terms and any applicable usage rights. Confirm the
                  arrangement in writing. You pay each other off-site — PhotoGigs does not take
                  payment.
                </p>
              </details>
            </div>
          </div>
        </section>

        <section className="cta-section" id="join">
          <div>
            <p className="kicker">09 / Make something happen</p>
            <h2>Your next great collaboration starts here.</h2>
            <p>Find the creative talent you need — or find the brief that needs your talent.</p>
          </div>
          <div className="hero-actions">
            <Link className="button" href="/signup">
              Join PhotoGigs <span className="arrow">→</span>
            </Link>
          </div>
        </section>

        <footer className="footer">
          <div className="footer-top">
            <div className="footer-brand">
              PhotoGigs
              <p>
                A home for creative work. Connecting talent, ideas and the people who bring them to
                life.
              </p>
            </div>
            <div className="footer-links">
              <div className="footer-col">
                <strong>EXPLORE</strong>
                <a href="#categories">Categories</a>
                <Link href="/browse">Find work</Link>
                <a href="#business">Hire talent</a>
                <a href="#loans">Loans</a>
              </div>
              <div className="footer-col">
                <strong>PHOTOGIGS</strong>
                <a href="#how">How it works</a>
                <a href="#faq">FAQs</a>
                <Link href="/contact">Contact</Link>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 PhotoGigs. All rights reserved.</span>
            <span>Made for people who make things.</span>
          </div>
        </footer>
      </div>

      <div className="mobile-cta" role="navigation" aria-label="Quick actions">
        <Link href="/login" className="button light">
          Log in
        </Link>
        <Link href="/signup" className="button">
          Join free <span className="arrow">→</span>
        </Link>
      </div>
    </div>
  );
}
