const fs = require("fs");
const path = require("path");

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === ".next") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (/\.(tsx|ts|css|json)$/.test(e.name)) acc.push(p);
  }
  return acc;
}

const root = path.join(__dirname, "..");
const files = walk(root);
let changed = 0;

for (const f of files) {
  if (f.includes(`${path.sep}scripts${path.sep}`)) continue;
  let c = fs.readFileSync(f, "utf8");
  const o = c;

  // Brand strings
  c = c.replace(/Join HOUR/g, "Join PhotoGigs");
  c = c.replace(/HOUR NETWORK/g, "PHOTOGIGS NETWORK");
  c = c.replace(/Join the network\./g, "Join PhotoGigs.");
  c = c.replace(/© \{now\} HOUR/g, "© {now} PhotoGigs");
  c = c.replace(/© 2026 HOUR/g, "© 2026 PhotoGigs");
  c = c.replace(/HOUR — A new way to work\./g, "PhotoGigs — A new way to work.");
  c = c.replace(/title: "HOUR/g, 'title: "PhotoGigs');
  c = c.replace(/HOUR connects/g, "PhotoGigs connects");
  c = c.replace(/HOUR isn't/g, "PhotoGigs isn't");
  c = c.replace(/HOUR \/ 002/g, "PhotoGigs / 002");
  c = c.replace(/found you on HOUR/g, "found you on PhotoGigs");
  c = c.replace(/Using HOUR/g, "Using PhotoGigs");
  c = c.replace(/HOUR collects/g, "PhotoGigs collects");
  c = c.replace(/By using HOUR/g, "By using PhotoGigs");
  c = c.replace(/aria-label="HOUR Home"/g, 'aria-label="PhotoGigs Home"');

  // Logo mark: H<em>OUR</em> → Photo<em>Gigs</em>
  c = c.replace(/>H<em>OUR<\/em></g, ">Photo<em>Gigs</em><");
  c = c.replace(/H<em style=\{\{ fontFamily: "var\(--font-serif\)", fontWeight: 400 \}\}>OUR<\/em>/g,
    'Photo<em style={{ fontFamily: "var(--font-serif)", fontWeight: 400 }}>Gigs</em>');

  // Keep storage key stable but rename event if present
  c = c.replace(/hour:open-join/g, "photogigs:open-join");
  // mode key can stay hour_mode for less churn OR rename — rename + migrate note
  c = c.replace(/hour_mode/g, "pg_mode");

  if (c !== o) {
    fs.writeFileSync(f, c);
    changed++;
    console.log("updated", path.relative(root, f));
  }
}

console.log("files changed:", changed);
