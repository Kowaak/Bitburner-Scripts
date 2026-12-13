/** @param {NS} ns */
export async function main(ns) {
  const BACKDOOR_TARGETS = new Set([
    "CSEC",
    "avmnite-02h",
    "I.I.I.I",
    "run4theh111z",
    "fulcrumassets",
    // "w0r1d_d43m0n", // Uncomment if you want automatic BitNode completion
  ]);

  const scanned = new Set(["home"]);
  const queue = [{ hostname: "home", path: ["home"] }];
  const allServers = [];

  // Scan the entire network and map all paths first
  while (queue.length > 0) {
    const { hostname: current, path } = queue.shift();
    const neighbors = ns.scan(current);

    for (const server of neighbors) {
      if (!scanned.has(server)) {
        scanned.add(server);
        const newPath = [...path, server];
        queue.push({ hostname: server, path: newPath });
        allServers.push({ hostname: server, path: newPath });
      }
    }
  }

  // Filter out player-owned servers for the progress count
  const targets = allServers.filter((s) => !s.hostname.startsWith("pserv"));
  const total = targets.length;

  // Nuke servers and backdoor these necessary for progression
  for (let i = 0; i < total; i++) {
    const { hostname, path } = targets[i];

    await nukeServer(ns, hostname);
    if (BACKDOOR_TARGETS.has(hostname)) {
      await backdoorServer(ns, hostname, path, i + 1, total);
    }
  }

  // Final completion toast
  ns.toast(`[${"█".repeat(15)}] 100% (${total}/${total}) Complete!`, "success", 4000);

  // ANSI codes for terminal colors
  const RESET = "\u001b[0m";
  const BLUE = "\u001b[36m";
  const GREEN = "\u001b[32m";
  const RED = "\u001b[31m";

  ns.tprint("-----------------------------------------------------------------");
  ns.tprint(
    `${"Server".padEnd(20)} | ${"Nuked".padEnd(6)} | ${"Backdoor".padEnd(8)} | ${"Req Hacking".padEnd(11)} | Ports`
  );
  ns.tprint("-----------------------------------------------------------------");

  for (const { hostname } of allServers) {
    const serverObj = ns.getServer(hostname);
    const hasRoot = serverObj.hasAdminRights;
    const hasBackdoor = serverObj.backdoorInstalled;

    // 3-color logic: Blue if backdoored, Green if nuked only, Red if neither
    let color = RED;
    if (hasBackdoor) {
      color = BLUE;
    } else if (hasRoot) {
      color = GREEN;
    }

    const nukedText = hasRoot ? "YES" : "NO";
    const bdText = hasBackdoor ? "YES" : "NO";

    const reqHack = serverObj.requiredHackingSkill;
    const reqPorts = serverObj.numOpenPortsRequired;

    ns.tprint(
      `${color}${hostname.padEnd(20)} | ${nukedText.padEnd(6)} | ${bdText.padEnd(8)} | ${String(reqHack).padEnd(11)} | ${reqPorts}${RESET}`
    );
  }
}

function getProgressBar(current, total, width = 15) {
  const ratio = current / total;
  const filled = Math.round(ratio * width);
  const empty = width - filled;
  const percent = Math.round(ratio * 100);
  return `[${"█".repeat(filled)}${"░".repeat(empty)}] ${percent}% (${current}/${total})`; 
}

async function nukeServer(ns, target) {
  if (ns.hasRootAccess(target)) return;

  let portsNeeded = ns.getServerNumPortsRequired(target);
  let portsOpened = 0;

  if (ns.fileExists("BruteSSH.exe", "home")) {
    ns.brutessh(target);
    portsOpened++;
  }
  if (ns.fileExists("FTPCrack.exe", "home")) {
    ns.ftpcrack(target);
    portsOpened++;
  }
  if (ns.fileExists("relaySMTP.exe", "home")) {
    ns.relaysmtp(target);
    portsOpened++;
  }
  if (ns.fileExists("HTTPWorm.exe", "home")) {
    ns.httpworm(target);
    portsOpened++;
  }
  if (ns.fileExists("SQLInject.exe", "home")) {
    ns.sqlinject(target);
    portsOpened++;
  }

  if (portsOpened >= portsNeeded) {
    ns.nuke(target);
  }
}

async function backdoorServer(ns, target, path, index, total) {
  const server = ns.getServer(target);

  // Must have root, meet hacking skill, and not already have a backdoor
  if (
    !server.hasAdminRights ||
    server.backdoorInstalled ||
    ns.getHackingLevel() < server.requiredHackingSkill
  ) {
    return;
  }

  // Show progress toast right before starting the backdoor
  const bar = getProgressBar(index, total);
  ns.toast(`${bar}\nBackdooring: ${target}`, "info", 3000);

  // Hop through each server in the path and verify every connection succeeds
  let connected = true;
  for (const hop of path) {
    if (!ns.singularity.connect(hop)) {
      connected = false;
      break;
    }
  }

  if (connected) {
    await ns.singularity.installBackdoor();
  }

  // Return to home
  ns.singularity.connect("home");
}