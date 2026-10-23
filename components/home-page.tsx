"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { HomeScroll } from "@/components/home-scroll";
import { openJoinModal } from "@/lib/join";
import { setMode } from "@/lib/mode";

const categories = [
  "Creators",
  "Models",
  "Hosts",
  "Events",
  "Campaigns",
  "Hospitality",
  "Retail",
  "Operations",
];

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
    description: "Creators / Models / Production",
  },
];

const IMG = (id: string, w = 1800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=92`;

export function HomePage() {
  const router = useRouter();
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
            minHeight: "760px",
            padding: "76px 48px 42px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div className="hero-top" style={{ display: "flex", justifyContent: "space-between" }}>
            <div className="micro hero-micro">A new way to work</div>
            <div className="micro hero-micro">001 / 2026</div>
          </div>

          <h1
            id="hero-title"
            className="hero-title"
            style={{
              marginTop: "auto",
              marginBottom: "52px",
              fontFamily: "var(--font-serif)",
              fontSize: "clamp(76px, 8.2vw, 145px)",
              fontWeight: 400,
              lineHeight: ".79",
              letterSpacing: "-.078em",
              overflow: "hidden",
            }}
          >
            <span className="hero-title-line">
              <span className="hero-title-inner">Work.</span>
            </span>
            <span className="hero-title-line">
              <span className="hero-title-inner">When</span>
            </span>
            <span className="hero-title-line">
              <span className="hero-title-inner"><em>you</em> want.</span>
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
                maxWidth: "285px",
                fontSize: "12px",
                lineHeight: "1.65",
                color: "var(--color-soft)",
              }}
            >
              A talent network for people and businesses that don&apos;t fit
              inside the usual nine-to-five.
            </p>

            <div
              className="hero-action"
              style={{ display: "flex", justifyContent: "flex-end" }}
            >
              <button type="button" id="heroJoin" className="dark-button btn-dark" onClick={openJoinModal}>
                Join PhotoGigs
                <span>↗</span>
              </button>
            </div>
          </div>
        </div>

        <div
          className="hero-visual hero-visual-overlay"
          style={{
            minHeight: "760px",
            overflow: "hidden",
            position: "relative",
            background: "#bcb5aa",
          }}
        >
          {/* Static photo — CSS entrance/breath only; no GSAP/WebGL interaction */}
          <img
            className="hero-image"
            src={IMG("photo-1529139574466-a303027c1d8b", 1800)}
            alt="Editorial fashion talent"
          />
          <div className="hero-index">Mumbai / India</div>
          <div className="hero-caption">Talent / Creator / Campaign</div>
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
                fontSize: "8px",
                textTransform: "uppercase",
                letterSpacing: ".13em",
              }}
            >
              <span
                className="status-dot"
                style={{
                  width: "5px",
                  height: "5px",
                  borderRadius: "50%",
                  background: "#31332c",
                }}
              />
              PHOTOGIGS NETWORK
            </div>
            <div
              className="network-count"
              style={{
                fontSize: "8px",
                color: "#817c73",
              }}
            >
              TALENT &middot; BUSINESS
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
            Find your people.<br />
            Find your <em>next thing.</em>
          </div>

          <div
            className="network-bottom"
            style={{
              paddingTop: "11px",
              borderTop: "1px solid rgba(20,20,19,.14)",
              display: "flex",
              justifyContent: "space-between",
              fontSize: "8px",
              color: "#777269",
            }}
          >
            <span>Creators &middot; Models &middot; Hosts</span>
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
        <div className="micro hero-micro">The idea</div>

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
              letterSpacing: "-.06em",
            }}
          >
            Work isn&apos;t one thing<br />
            anymore. <em>Neither<br />
            should your options.</em>
          </h2>

          <p
            className="statement-copy"
            style={{
              maxWidth: "510px",
              marginTop: "40px",
              fontSize: "13px",
              lineHeight: "1.7",
              color: "var(--color-soft)",
            }}
          >
            PhotoGigs connects people looking for flexible work with businesses
            looking for people &mdash; without forcing either side into an
            old-fashioned model.
          </p>
        </div>
      </section>

      {/* ─── MOVING TALENT CATEGORIES ─────────────────────────────── */}
      <div
        className="categories"
        style={{
          overflow: "hidden",
          borderTop: "1px solid var(--color-line)",
          borderBottom: "1px solid var(--color-line)",
          padding: "27px 0",
          whiteSpace: "nowrap",
        }}
        aria-hidden="true"
      >
        <div className="category-track">
          {categories.map((cat, i) => (
            <div key={`${cat}-${i}`} className="category">
              {cat} <i />
            </div>
          ))}
          {/* duplicate for seamless loop */}
          {categories.map((cat, i) => (
            <div key={`${cat}-dup-${i}`} className="category">
              {cat} <i />
            </div>
          ))}
        </div>
      </div>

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
            <div className="micro">The PhotoGigs network</div>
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
              People for
              <br />
              the moment.
            </h2>
          </div>
          <p
            style={{
              maxWidth: 290,
              margin: 0,
              color: "var(--color-soft)",
              fontSize: 11,
              lineHeight: 1.6,
            }}
          >
            A talent directory and a job board. Both open after you sign in. Public
            profile links stay readable without an account.
          </p>
        </div>

        <div className="network-editorial-grid">
          <Link href="/talent" className="network-tile network-tile-large">
            <img
              data-scale-scrub
              className="will-change-transform"
              src="https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1100&q=85"
              alt="Creators"
            />
            <div className="network-tile-info">
              <div>
                <div className="micro" style={{ color: "white" }}>
                  01 / Creative
                </div>
                <div className="network-tile-name">Creators</div>
              </div>
              <span className="network-tile-meta">View network →</span>
            </div>
          </Link>

          <Link href="/talent" className="network-tile">
            <img
              data-scale-scrub
              className="will-change-transform"
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85"
              alt="Models"
            />
            <div className="network-tile-info">
              <div>
                <div className="micro" style={{ color: "white" }}>
                  02 / Brand
                </div>
                <div className="network-tile-name">Models</div>
              </div>
              <span className="network-tile-meta">Browse →</span>
            </div>
          </Link>

          <Link href="/signup?type=talent&next=/work" className="network-tile">
            <img
              data-scale-scrub
              className="will-change-transform"
              src="https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=900&q=85"
              alt="Hosts"
            />
            <div className="network-tile-info">
              <div>
                <div className="micro" style={{ color: "white" }}>
                  03 / Live
                </div>
                <div className="network-tile-name">Hosts</div>
              </div>
              <span className="network-tile-meta">Join →</span>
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
            alt="Creator and model working"
            style={{
              height: "100%",
              objectFit: "cover",
              filter: "saturate(.78)",
            }}
          />
          <div className="editorial-label">Talent / Mumbai / 02</div>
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
            01 / FOR TALENT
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
                letterSpacing: "-.06em",
              }}
            >
              Your time.<br />
              Your work.<br />
              <em>Your way.</em>
            </h2>

            <p
              className="editorial-copy-text"
              style={{
                maxWidth: "355px",
                marginTop: "35px",
                fontSize: "12px",
                lineHeight: "1.7",
                color: "var(--color-soft)",
              }}
            >
              Join a network where you choose what you do, when you do it
              and who you work with. From campaigns and shoots to events
              and shifts.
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
              letterSpacing: "-.06em",
            }}
          >
            Work that<br />
            moves with <em>you.</em>
          </h2>

          <p
            className="work-note"
            style={{
              width: "240px",
              fontSize: "10px",
              lineHeight: "1.6",
              color: "var(--color-soft)",
            }}
          >
            PhotoGigs isn&apos;t built around one kind of job. It&apos;s built
            around the people doing the work.
          </p>
        </div>

        <div className="home-hscroll-wrap" style={{ marginTop: "10px" }}>
          <div className="work-list home-hscroll-track">
            {workTypes.map((item) => (
              <Link
                key={item.number}
                href="/work"
                className="work-item"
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
                  style={{ fontSize: "9px", color: "#817c73" }}
                >
                  {item.description}
                </div>
                <div className="work-arrow" style={{ fontSize: "17px", transition: "transform .35s ease" }}>
                  ↗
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
              letterSpacing: "-.06em",
            }}
          >
            Where do you<br />
            want to <em>start?</em>
          </h2>

          <p
            className="entry-sub"
            style={{
              width: "235px",
              fontSize: "10px",
              lineHeight: "1.6",
              color: "var(--color-soft)",
            }}
          >
            Two sides of the same network. One account. A different way
            to work.
          </p>
        </div>

        <div
          className="entry-grid"
        >
          <button
            className="entry-card"
            data-rise
            data-role="talent"
            onClick={() => {
              setMode("talent");
              router.push("/signup?type=talent");
            }}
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
                I&apos;m talent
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
                Find<br />
                <em>work.</em>
              </div>
            </div>
            <div
              className="entry-bottom"
              style={{
                paddingTop: "14px",
                borderTop: "1px solid currentColor",
                display: "flex",
                justifyContent: "space-between",
                fontSize: "9px",
                opacity: ".7",
              }}
            >
              <span>Create your talent profile</span>
              <span className="entry-arrow" style={{ fontSize: "18px", transition: "transform .35s ease" }}>
                ↗
              </span>
            </div>
            <div
              style={{
                content: '""',
                position: "absolute",
                inset: "100% 0 0",
                background: "#171716",
                transition: "inset .55s cubic-bezier(.2,.8,.2,1)",
                zIndex: 0,
              }}
              aria-hidden="true"
            />
          </button>

          <button
            className="entry-card"
            data-rise
            data-role="business"
            onClick={() => {
              setMode("business");
              router.push("/signup?type=business");
            }}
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
                I&apos;m a business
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
                Find<br />
                <em>people.</em>
              </div>
            </div>
            <div
              className="entry-bottom"
              style={{
                paddingTop: "14px",
                borderTop: "1px solid currentColor",
                display: "flex",
                justifyContent: "space-between",
                fontSize: "9px",
                opacity: ".7",
              }}
            >
              <span>Build your business account</span>
              <span className="entry-arrow" style={{ fontSize: "18px", transition: "transform .35s ease" }}>
                ↗
              </span>
            </div>
            <div
              style={{
                content: '""',
                position: "absolute",
                inset: "100% 0 0",
                background: "#171716",
                transition: "inset .55s cubic-bezier(.2,.8,.2,1)",
                zIndex: 0,
              }}
              aria-hidden="true"
            />
          </button>
        </div>
      </section>

      {/* ─── DARK BRAND STATEMENT ─────────────────────────────────── */}
      <section
        className="dark"
        style={{
          minHeight: "680px",
          padding: "88px 48px",
          background: "#161615",
          color: "white",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
        aria-labelledby="dark-title"
      >
        <div className="dark-top" style={{ display: "flex", justifyContent: "space-between" }}>
          <div className="dark-label" style={{ fontSize: "8px", letterSpacing: ".15em", textTransform: "uppercase", color: "rgba(255,255,255,.42)" }}>
            PhotoGigs / 002
          </div>
          <div className="dark-label" style={{ fontSize: "8px", letterSpacing: ".15em", textTransform: "uppercase", color: "rgba(255,255,255,.42)" }}>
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
            color: "#faf9f6",
          }}
        >
          The future of work<br />
          looks a little more<br />
          <em style={{ color: "#faf9f6", fontStyle: "italic" }}>human.</em>
        </h2>

        <div className="dark-bottom" style={{ display: "flex", justifyContent: "space-between" }}>
          <p
            className="dark-copy"
            style={{
              maxWidth: "310px",
              fontSize: "10px",
              lineHeight: "1.65",
              color: "rgba(255,255,255,.44)",
            }}
          >
            Less fixed. More flexible. More choice for the person doing
            the work, and more possibilities for the person hiring.
          </p>
          <div className="dark-label" style={{ fontSize: "8px", letterSpacing: ".15em", textTransform: "uppercase", color: "rgba(255,255,255,.42)" }}>
            Built around people
          </div>
        </div>
      </section>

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
        <div className="micro">Enter the network</div>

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
          Your next<br />
          hour starts<br />
          <em>here.</em>
        </h2>

        <div
          className="final-bottom"
          style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}
        >
          <p
            className="final-copy"
            style={{
              maxWidth: "300px",
              fontSize: "11px",
              lineHeight: "1.6",
              color: "var(--color-soft)",
            }}
          >
            Join as talent. Join as a business. Build your profile and
            start from there.
          </p>

          <button type="button" id="finalJoin" className="dark-button btn-dark" onClick={openJoinModal}>
            Join PhotoGigs
            <span>↗</span>
          </button>
        </div>
      </section>

      {/* ─── FOOTER ───────────────────────────────────────────────── */}
      {/* Footer is rendered in layout.tsx */}
    </HomeScroll>
  );
}