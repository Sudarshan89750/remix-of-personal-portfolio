import Link from "next/link";

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-logo">
        Photo<em>Gigs</em>
      </div>

      <nav className="footer-links" aria-label="Footer navigation">
        <Link href="/upcoming" className="footer-link flip-link">
          <span className="flip-face">Upcoming</span>
          <span className="flip-face flip-back" aria-hidden="true">Not live</span>
        </Link>
        <Link href="/loans" className="footer-link flip-link">
          <span className="flip-face">Loans</span>
          <span className="flip-face flip-back" aria-hidden="true">Apply</span>
        </Link>
        <Link href="/contact" className="footer-link flip-link">
          <span className="flip-face">Contact</span>
          <span className="flip-face flip-back" aria-hidden="true">Write</span>
        </Link>
        <Link href="/about" className="footer-link flip-link">
          <span className="flip-face">About</span>
          <span className="flip-face flip-back" aria-hidden="true">The story</span>
        </Link>
        <Link href="/work" className="footer-link flip-link">
          <span className="flip-face">Work</span>
          <span className="flip-face flip-back" aria-hidden="true">The board</span>
        </Link>
        <Link href="/privacy" className="footer-link flip-link">
          <span className="flip-face">Privacy</span>
          <span className="flip-face flip-back" aria-hidden="true">Your data</span>
        </Link>
        <Link href="/terms" className="footer-link flip-link">
          <span className="flip-face">Terms</span>
          <span className="flip-face flip-back" aria-hidden="true">The rules</span>
        </Link>
      </nav>

      <div className="footer-copy">© 2026 PhotoGigs</div>
    </footer>
  );
}
