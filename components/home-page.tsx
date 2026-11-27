"use client";

import Link from "next/link";
import { HomeScroll } from "@/components/home-scroll";
import { FAQ } from "@/components/faq";
import { ScrollLetters } from "@/components/scroll-letters";
import { VelocityMarquee } from "@/components/velocity-marquee";
import { openJoinModal } from "@/lib/join";
import { JOB_CATEGORIES } from "@/lib/categories";
import { LOANS } from "@/lib/loans";
import { setMode } from "@/lib/mode";

const categories: string[] = [...JOB_CATEGORIES];

const workTypes = [
  {
    number: "01",
    name: "Campaigns",
    description: "Brand / Social / Content",
  },
  {
    number: "02",
    name: "Events",
    description: "Hosts / Staff / Experiences",
  },
  {
    number: "03",
    name: "Hospitality",
    description: "Hotels / Restaurants / Service",
  },
  {
    number: "04",
    name: "Retail",
    description: "Stores / Launches / Brand",
  },
  {
    number: "05",
    name: "Creative",
    description: "Portraits / Editorial / Sets",
  },
];

const IMG = (id: string, w = 1800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=92`;

export function HomePage() {
  return (
    <HomeScroll>
      {/* ─── HERO ─────────────────────────────────────────────────── */}
      <section
        className="hero"
        style={{
          minHeight: "calc(100vh - 89px)",
          display: "grid",
          gridTemplateColumns: "44% 56%",
          position: "relative",
        }}
        aria-labelledby="hero-title"
      >
        <div
          className="hero-copy"
          style={{
            minHeight: 0,
            padding: "76px 48px 42px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div className="hero-top" style={{ display: "flex", justifyContent: "space-between" }}>
            <div className="micro hero-micro">001 / 2026</div>
          </div>

          <h1
            id="hero-title"
            className="hero-title"
            style={{
              marginTop: "auto",
              marginBottom: "52px",
              fontFamily: "var(--font-serif)",
              fontSize: "clamp(64px, 7.6vw, 124px)",
              fontWeight: 400,
              lineHeight: ".79",
              letterSpacing: "-.078em",
            }}
          >
            <span className="hero-title-line">
              <span className="hero-title-inner">Post the brief.</span>
            </span>
            <span className="hero-title-line">
              <span className="hero-title-inner">Hire one</span>
            </span>
            <span className="hero-title-line">
              <span className="hero-title-inner">photographer.</span>
            </span>
          </h1>

          <div
            className="hero-bottom"
            style={{
              borderTop: "1px solid var(--color-line)",
              paddingTop: "17px",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "30px",
            }}
          >
            <p
              className="hero-description"
              style={{
                maxWidth: "36ch",
                fontSize: "16px",
                lineHeight: "1.6",
                color: "var(--color-soft)",
              }}
            >
              A job board for photo work in India. Post the city, the date,
              and the budget. A photographer sends a price. You accept one.
            </p>

            <div
              className="hero-action"
              style={{ display: "flex", justifyContent: "flex-end" }}
            >
              <button type="button" id="heroJoin" className="dark-button btn-dark" onClick={openJoinModal}>
                Join PhotoGigs
              </button>
            </div>
          </div>
        </div>

        <div
          className="hero-visual hero-visual-overlay"
          style={{
            minHeight: 0,
            overflow: "visible",
            position: "relative",
            background: "var(--color-paper2)",
          }}
        >
          {/* Static photo — CSS entrance/breath only; no GSAP/WebGL interaction */}
          <img
            className="hero-image"
            src={IMG("photo-1529139574466-a303027c1d8b", 1800)}
            alt="Fashion photograph, black clothing, studio light"
          />
          <div className="hero-index">Mumbai</div>
          <div className="hero-caption">Print 001</div>
        </div>

        {/* Glass network message */}
        <div className="network-float">
          <div
            className="network-top"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingBottom: "12px",
              borderBottom: "1px solid rgba(20,20,19,.14)",
            }}
          >
            <div
              className="network-status"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontFamily: "var(--font-mono)",
                fontSize: "11px",
                textTransform: "uppercase",
                letterSpacing: ".14em",
              }}
            >
              <span
                className="status-dot"
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: "var(--color-brass)",
                }}
              />
              Open jobs
            </div>
            <div
              className="network-count"
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "11px",
                letterSpacing: ".14em",
                color: "var(--color-soft)",
              }}
            >
              INDIA
            </div>
          </div>

          <div
            className="network-copy"
            style={{
              padding: "18px 0 13px",
              fontFamily: "var(--font-serif)",
              fontSize: "27px",
              lineHeight: ".96",
              letterSpacing: "-.045em",
            }}
          >
            Post a job.<br />
            Or apply to <em>one.</em>
          </div>

          <div
            className="network-bottom"
            style={{
              paddingTop: "11px",
              borderTop: "1px solid rgba(20,20,19,.14)",
              display: "flex",
              justifyContent: "space-between",
              fontFamily: "var(--font-mono)",
              fontSize: "11px",
              letterSpacing: ".12em",
              textTransform: "uppercase",
              color: "var(--color-soft)",
            }}
          >
            <span>Weddings, portraits, editorial</span>
            <span>01</span>
          </div>
        </div>
      </section>

      {/* ─── ABOUT STATEMENT ──────────────────────────────────────── */}
      <section
        className="statement"
        id="about"
        style={{
          padding: "140px 8vw 155px",
          display: "grid",
          gridTemplateColumns: "27% 73%",
          borderTop: "1px solid var(--color-line)",
        }}
        aria-labelledby="statement-title"
      >
        <div className="micro hero-micro">002</div>

        <div className="statement-main" style={{ maxWidth: "880px" }}>
          <h2
            id="statement-title"
            className="statement-title"
            data-word-scrub
            style={{
              fontFamily: "var(--font-serif)",
              fontWeight: 400,
              fontSize: "clamp(49px, 5.3vw, 84px)",
              lineHeight: ".94",
              letterSpacing: "-.02em",
            }}
          >
            A photographer.<br />
            A brief.<br />
            <em>One yes.</em>
          </h2>

          <p
            className="statement-copy"
            style={{
              maxWidth: "42ch",
              marginTop: "40px",
              fontSize: "16px",
              lineHeight: "1.6",
              color: "var(--color-soft)",
            }}
          >
            You write the job. Photographers apply with a price and a note.
            You accept one proposal.
          </p>
        </div>
      </section>

      <VelocityMarquee items={categories} />
      <ScrollLetters text="ONE YES" />

      {/* ─── PEOPLE FOR THE MOMENT (designer section) ─────────────── */}
      <section
        className="network-editorial"
        id="network"
        style={{
          padding: "62px 42px",
          borderBottom: "1px solid var(--color-line)",
        }}
      >
        <div
          className="network-editorial-heading"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            marginBottom: 30,
            gap: 40,
            flexWrap: "wrap",
          }}
        >
          <div>
            <h2
              style={{
                fontFamily: "var(--font-serif)",
                fontWeight: 400,
                fontSize: "clamp(42px,5vw,59px)",
                lineHeight: 0.86,
                letterSpacing: "-.04em",
                margin: "7px 0 0",
              }}
            >
              Photographers
              <br />
              on the list.
            </h2>
          </div>
          <p
            style={{
              maxWidth: "36ch",
              margin: 0,
              color: "var(--color-soft)",
              fontSize: 16,
              lineHeight: 1.6,
            }}
          >
            The directory opens after you sign in. A public profile link
            still loads without an account.
          </p>
        </div>

        <div className="network-editorial-grid">
          <Link href="/talent" className="network-tile network-tile-large">
            <img
              data-scale-scrub
              className="will-change-transform"
              src="https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1100&q=85"
              alt="Woman in a red dress, walking"
            />
            <div className="network-tile-info">
              <div>
                <div className="micro" style={{ color: "var(--color-paper)" }}>
                  01
                </div>
                <div className="network-tile-name">Directory</div>
              </div>
              <span className="network-tile-meta">Open profiles</span>
            </div>
          </Link>

          <Link href="/talent" className="network-tile">
            <img
              data-scale-scrub
              className="will-change-transform"
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85"
              alt="Woman with shopping bags on a city street"
            />
            <div className="network-tile-info">
              <div>
                <div className="micro" style={{ color: "var(--color-paper)" }}>
                  02
                </div>
                <div className="network-tile-name">Street</div>
              </div>
              <span className="network-tile-meta">Open profiles</span>
            </div>
          </Link>

          <Link href="/signup?type=talent&next=/work" className="network-tile">
            <img
              data-scale-scrub
              className="will-change-transform"
              src="https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=900&q=85"
              alt="Bright room with a wooden table"
            />
            <div className="network-tile-info">
              <div>
                <div className="micro" style={{ color: "var(--color-paper)" }}>
                  03
                </div>
                <div className="network-tile-name">Your profile</div>
              </div>
              <span className="network-tile-meta">Create account</span>
            </div>
          </Link>
        </div>
      </section>

      {/* ─── EDITORIAL ────────────────────────────────────────────── */}
      <section
        className="editorial home-pin editorial-grid-layout"
        id="talent"
        style={{
          minHeight: "760px",
          background: "var(--color-paper2)",
        }}
        aria-labelledby="editorial-title"
      >
        <div className="editorial-image" style={{ position: "relative", overflow: "hidden" }}>
          <img
            className="will-change-transform"
            src={IMG("photo-1531123897727-8f129e1688ce", 1500)}
            alt="Close portrait in warm light"
            style={{
              height: "100%",
              objectFit: "cover",
              filter: "saturate(1.08)",
            }}
          />
          <div className="editorial-label">003</div>
        </div>

        <div
          className="editorial-copy"
          style={{
            padding: "70px 58px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div className="editorial-number meta" style={{ letterSpacing: ".15em", color: "var(--color-muted-strong)" }}>
            003
          </div>

          <div>
            <h2
              id="editorial-title"
              className="editorial-title"
              style={{
                fontFamily: "var(--font-serif)",
                fontWeight: 400,
                fontSize: "clamp(53px,5vw,80px)",
                lineHeight: ".89",
                letterSpacing: "-.02em",
              }}
            >
              Your rate.<br />
              Your city.<br />
              <em>Your jobs.</em>
            </h2>

            <p
              className="editorial-copy-text"
              style={{
                maxWidth: "38ch",
                marginTop: "35px",
                fontSize: "16px",
                lineHeight: "1.6",
                color: "var(--color-soft)",
              }}
            >
              Put a rate and a city on the profile. Apply to jobs that match.
            </p>
          </div>
        </div>
      </section>

      {/* ─── INTERACTIVE WORK TYPES ───────────────────────────────── */}
      <section
        className="work-types home-pin"
        id="work"
        style={{
          padding: "125px 48px 135px",
        }}
        aria-labelledby="work-title"
      >
        <div
          className="work-head"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            borderBottom: "1px solid var(--color-line)",
            paddingBottom: "32px",
          }}
        >
          <h2
            id="work-title"
            className="work-title"
            data-word-scrub
            style={{
              fontFamily: "var(--font-serif)",
              fontWeight: 400,
              fontSize: "clamp(48px,5vw,76px)",
              lineHeight: ".9",
              letterSpacing: "-.02em",
            }}
          >
            Jobs on<br />
            the board.
          </h2>

          <p
            className="work-note"
            style={{
              width: "32ch",
              fontSize: "16px",
              lineHeight: "1.6",
              color: "var(--color-soft)",
            }}
          >
            Campaigns, events, hospitality, retail, and other shoots.
            The brief is the job. The proposal is the offer.
          </p>
        </div>

        <div className="home-hscroll-wrap" style={{ marginTop: "10px" }}>
          <div className="work-list home-hscroll-track">
            {workTypes.map((item) => (
              <Link
                key={item.number}
                href="/work"
                className="work-item list-in"
              >
                <div className="work-number meta" style={{ color: "var(--color-muted-strong)" }}>
                  {item.number}
                </div>
                <div
                  className="work-name"
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: "35px",
                    letterSpacing: "-.045em",
                  }}
                >
                  {item.name}
                </div>
                <div
                  className="work-description"
                  style={{ fontSize: "14px", color: "var(--color-soft)" }}
                >
                  {item.description}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TWO SIDES ────────────────────────────────────────────── */}
      <section
        className="entry"
        id="business"
        style={{
          padding: "0 48px 140px",
        }}
        aria-labelledby="entry-title"
      >
        <div
          className="entry-head"
          style={{
            paddingBottom: "30px",
            borderBottom: "1px solid var(--color-line)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
          }}
        >
          <h2
            id="entry-title"
            className="entry-title"
            style={{
              fontFamily: "var(--font-serif)",
              fontWeight: 400,
              fontSize: "clamp(48px,5vw,75px)",
              lineHeight: ".88",
              letterSpacing: "-.02em",
            }}
          >
            Photographer<br />
            or client.
          </h2>

          <p
            className="entry-sub"
            style={{
              width: "32ch",
              fontSize: "16px",
              lineHeight: "1.6",
              color: "var(--color-soft)",
            }}
          >
            One account. Talent applies to jobs. A business posts them
            and accepts a proposal.
          </p>
        </div>

        <div
          className="entry-grid"
        >
          <Link
            href="/signup?type=talent"
            className="entry-card"
            data-rise
            data-role="talent"
            onClick={() => setMode("talent")}
            style={{
              minHeight: "405px",
              padding: "37px 25px 30px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              position: "relative",
              overflow: "hidden",
              transition: "color .5s ease, background .5s ease",
              background: "transparent",
              border: "none",
              paddingLeft: 0,
              borderRight: "1px solid var(--color-line)",
            }}
          >
            <div style={{ position: "relative", zIndex: 1 }}>
              <div className="entry-small micro" style={{ letterSpacing: ".15em", opacity: ".65" }}>
                Photographer
              </div>
              <div
                className="entry-big"
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "clamp(57px,5.7vw,88px)",
                  lineHeight: ".82",
                  letterSpacing: "-.07em",
                }}
              >
                Apply to<br />
                <em>jobs.</em>
              </div>
            </div>
            <div
              className="entry-bottom"
              style={{
                paddingTop: "14px",
                borderTop: "1px solid currentColor",
                display: "flex",
                justifyContent: "space-between",
                fontSize: "14px",
              }}
            >
              <span>Create the profile, then send proposals</span>
            </div>
            <div
              style={{
                content: '""',
                position: "absolute",
                inset: "100% 0 0",
                background: "var(--color-bg-dark)",
                transition: "inset .55s cubic-bezier(.2,.8,.2,1)",
                zIndex: 0,
              }}
              aria-hidden="true"
            />
          </Link>

          <Link
            href="/signup?type=business"
            className="entry-card"
            data-rise
            data-role="business"
            onClick={() => setMode("business")}
            style={{
              minHeight: "405px",
              padding: "37px 25px 30px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              position: "relative",
              overflow: "hidden",
              transition: "color .5s ease, background .5s ease",
              background: "transparent",
              border: "none",
              paddingRight: 0,
              paddingLeft: "45px",
            }}
          >
            <div style={{ position: "relative", zIndex: 1 }}>
              <div className="entry-small micro" style={{ letterSpacing: ".15em", opacity: ".65" }}>
                Client
              </div>
              <div
                className="entry-big"
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "clamp(57px,5.7vw,88px)",
                  lineHeight: ".82",
                  letterSpacing: "-.07em",
                }}
              >
                Post<br />
                <em>a job.</em>
              </div>
            </div>
            <div
              className="entry-bottom"
              style={{
                paddingTop: "14px",
                borderTop: "1px solid currentColor",
                display: "flex",
                justifyContent: "space-between",
                fontSize: "14px",
              }}
            >
              <span>Post a brief and review proposals</span>
            </div>
            <div
              style={{
                content: '""',
                position: "absolute",
                inset: "100% 0 0",
                background: "var(--color-bg-dark)",
                transition: "inset .55s cubic-bezier(.2,.8,.2,1)",
                zIndex: 0,
              }}
              aria-hidden="true"
            />
          </Link>
        </div>
      </section>

      {/* ─── DARK BRAND STATEMENT ─────────────────────────────────── */}
      <section
        className="dark"
        style={{
          minHeight: "680px",
          padding: "88px 48px",
          background: "var(--color-bg-dark)",
          color: "var(--color-paper)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
        aria-labelledby="dark-title"
      >
        <div className="dark-top" style={{ display: "flex", justifyContent: "space-between" }}>
          <div className="dark-label micro" style={{ color: "var(--color-paper)" }}>
            004
          </div>
          <div className="dark-label micro" style={{ color: "var(--color-paper)" }}>
            2026
          </div>
        </div>

        <h2
          id="dark-title"
          className="dark-title"
          data-word-scrub
          style={{
            maxWidth: "1150px",
            fontFamily: "var(--font-serif)",
            fontWeight: 400,
            fontSize: "clamp(70px,9vw,145px)",
            lineHeight: ".79",
            letterSpacing: "-.078em",
            color: "var(--color-paper)",
          }}
        >
          The rate is on<br />
          the profile. The<br />
          <em style={{ color: "var(--color-brass)", fontStyle: "italic" }}>job is here.</em>
        </h2>

        <div className="dark-bottom" style={{ display: "flex", justifyContent: "space-between" }}>
          <p
            className="dark-copy"
            style={{
              maxWidth: "36ch",
              fontSize: "16px",
              lineHeight: "1.6",
              color: "var(--color-paper)",
            }}
          >
            You see the city, the date, and the price before you accept.
            Nothing else is charged on this site.
          </p>
          <div className="dark-label micro" style={{ color: "var(--color-paper)" }}>
            No checkout yet
          </div>
        </div>
      </section>

      <section
        id="loans"
        style={{ padding: "clamp(72px, 10vw, 125px) clamp(20px, 4vw, 48px)" }}
        aria-labelledby="loans-title"
      >
        <div className="micro">Loans</div>
        <h2
          id="loans-title"
          style={{
            fontFamily: "var(--font-serif)",
            fontWeight: 400,
            fontSize: "clamp(48px, 5vw, 76px)",
            lineHeight: 0.9,
            letterSpacing: "-.02em",
            marginTop: 16,
            maxWidth: "12ch",
          }}
        >
          Money for the work.
        </h2>
        <p style={{ marginTop: 20, maxWidth: "40ch", fontSize: 16, lineHeight: 1.6, color: "var(--color-soft)" }}>
          Gear, a studio, a shoot you have to fund first, or a business, personal, wedding, or home loan. Filing one is not an approval.
        </p>
        <div style={{ marginTop: 36, display: "flex", flexWrap: "wrap", gap: "12px 28px" }}>
          {LOANS.map((loan) => (
            <Link key={loan.slug} href={`/loans/${loan.slug}`} className="meta" style={{ borderBottom: "1px solid var(--color-line)", paddingBottom: 6 }}>
              {loan.name}
            </Link>
          ))}
        </div>
        <p style={{ marginTop: 28 }}>
          <Link href="/loans" className="btn-dark">
            See the loans
          </Link>
        </p>
      </section>

      <FAQ />

      {/* ─── FINAL CTA ────────────────────────────────────────────── */}
      <section
        className="final"
        style={{
          minHeight: "600px",
          padding: "85px 48px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
        aria-labelledby="final-title"
      >
        <div className="micro">005</div>

        <h2
          id="final-title"
          className="final-title"
          data-word-scrub
          style={{
            fontFamily: "var(--font-serif)",
            fontWeight: 400,
            fontSize: "clamp(72px,8.4vw,132px)",
            lineHeight: ".79",
            letterSpacing: "-.078em",
          }}
        >
          Create the<br />
          account. Then<br />
          <em>post or apply.</em>
        </h2>

        <div
          className="final-bottom"
          style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}
        >
          <p
            className="final-copy"
            style={{
              maxWidth: "36ch",
              fontSize: "16px",
              lineHeight: "1.6",
              color: "var(--color-soft)",
            }}
          >
            Talent sends proposals. A business posts the job and accepts one.
          </p>

          <button type="button" id="finalJoin" className="dark-button btn-dark" onClick={openJoinModal}>
            Join PhotoGigs
          </button>
        </div>
      </section>

      {/* ─── FOOTER ───────────────────────────────────────────────── */}
      {/* Footer is rendered in layout.tsx */}
    </HomeScroll>
  );
}