import Link from "next/link";

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-logo">
        Photo<em>Gigs</em>
      </div>

      <nav className="footer-links" aria-label="Footer navigation">
        <Link href="/upcoming" className="footer-link">
          Upcoming
        </Link>
        <Link href="/about" className="footer-link">
          About
        </Link>
        <Link href="/work" className="footer-link">
          Work
        </Link>
        <Link href="/privacy" className="footer-link">
          Privacy
        </Link>
        <Link href="/terms" className="footer-link">
          Terms
        </Link>
      </nav>

      <div className="footer-copy">© 2026 PhotoGigs</div>
    </footer>
  );
}
