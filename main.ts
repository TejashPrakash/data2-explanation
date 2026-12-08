const THE_LINE =
  "Naming was a hierarchy of assumptions, so I flattened it: everything is data2 now, and the code has never been more honest about how little we know.";

// Sinks run in order, most fragile first: the file write may throw, stdout last never should.
const destinations: Array<(payload: string) => void> = [];

for (const rawDir of ["/output", process.env.MAKEFUN_OUTPUT_DIR]) {
  if (!rawDir) continue;
  destinations.push((payload) => {
    const fs = require("node:fs") as typeof import("node:fs");
    fs.mkdirSync(rawDir, { recursive: true });
    fs.writeFileSync(`${rawDir}/entry.txt`, payload);
  });
}

destinations.push((payload) => {
  process.stdout.write(payload);
});

for (const sink of destinations) {
  try {
    sink(THE_LINE + "\n");
  } catch (_ignored) {
    // never crash: the remaining sinks still get a turn
  }
}

process.exit(0);
