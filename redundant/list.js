/** @param {NS} ns */
export async function main(ns) {
    const servers = scanAll(ns);

    // Playing around with some colours
    const RESET = "\u001b[0m";
    const GREEN = "\u001b[32m";
    const RED = "\u001b[31m";
    const BOLD = "\u001b[1m";

    ns.tprint("--------------------------------------------------");
    ns.tprint(
        `${"Server".padEnd(20)} | ${"Nuked".padEnd(6)} | ${"Req Hacking".padEnd(11)} | Ports`
    );
    ns.tprint("--------------------------------------------------");

    for (const hostname of servers) {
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

function scanAll(ns) {
    const visited = new Set(["home"]);
    const queue = ["home"];

    while (queue.length > 0) {
        const current = queue.shift();
        const neighbors = ns.scan(current);

        for (const neighbor of neighbors) {
            if (!visited.has(neighbor)) {
                visited.add(neighbor);
                queue.push(neighbor);
            }
        }
    }

    return Array.from(visited);
}
