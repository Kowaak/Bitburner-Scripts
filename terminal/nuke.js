/** @param {NS} ns */
export async function main(ns) {
  const scanned = new Set(["home"]);
  const queue = ["home"];
  const allServers = [];

  // Going through the whole network and running nukeServer()
  while (queue.length > 0) {
    const current = queue.shift();
    const neighbors = ns.scan(current);

    for (const server of neighbors) {
      if (!scanned.has(server)) {
        scanned.add(server);
        queue.push(server);
        allServers.push(server);

        // Skip player owned servers
        if (server.startsWith("pserv")) continue;
        await nukeServer(ns, server);
      }
    }
  }
  
  // Playing around with some colours
  const RESET = "\u001b[0m";
  const GREEN = "\u001b[32m";
  const RED = "\u001b[31m";

  ns.tprint("--------------------------------------------------");
  ns.tprint(
    `${"Server".padEnd(20)} | ${"Nuked".padEnd(6)} | ${"Req Hacking".padEnd(11)} | Ports`
  );
  ns.tprint("--------------------------------------------------");

  // Loop through all discovered servers to print their status
  for (const hostname of allServers) {
    const hasRoot = ns.hasRootAccess(hostname);
    
    const color = hasRoot ? GREEN : RED;
    const nukedText = hasRoot ? "YES" : "NO";
    
    const reqHack = ns.getServerRequiredHackingLevel(hostname);
    const reqPorts = ns.getServerNumPortsRequired(hostname);

    ns.tprint(
      `${color}${hostname.padEnd(20)} | ${nukedText.padEnd(6)} | ${String(reqHack).padEnd(11)} | ${reqPorts}${RESET}`
    );
  }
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
