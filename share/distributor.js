// List of all the servers
function getAllServers(ns) {
    let serverList = [];
    let queue = ["home"];
    let visited = new Set(queue);

    while (queue.length > 0) {
        let current = queue.shift();
        serverList.push(current);
        let neighbors = ns.scan(current);
        for (let next of neighbors) {
            if (!visited.has(next)) {
                visited.add(next);
                queue.push(next);
            }
        }
    }
    return serverList;
}

export async function main(ns) {
    const shareScript = "share/share-worker.js";
    const hackScript = "share/basic-hack.js";
    const startupScripts = ["terminal/hacknode.js", "terminal/IPvGO.js"];

    const RESET = "\u001b[0m";
    const YELLOW = "\u001b[33m";
    const GREEN = "\u001b[32m";

    // Launch hacknode.js and IPvGO.js at the start
    for (let script of startupScripts) {
        if (!ns.isRunning(script, "home")) {
            let pid = ns.exec(script, "home", 1);
            if (pid <= 0) {
                ns.tprint(`ERROR: Not enough RAM to start ${script} on home`);
            }  
        }
    }

    const shareRam = ns.getScriptRam(shareScript, "home");
    const hackRam = ns.getScriptRam(hackScript, "home");
    const allServers = getAllServers(ns);

    for (let server of allServers) {
        if (!ns.hasRootAccess(server)) {
            ns.tprint(`${YELLOW}SKIPPED: ${server} - No root access${RESET}`);
            continue;
        }

        let isPlayerServer = (server === "home" || server.startsWith("pserv") || ns.getServer(server).purchasedByPlayer);

        // Safety: If the server has 0 max money, skip it
        if (!isPlayerServer && ns.getServerMaxMoney(server) === 0) continue;

        let activeScript = isPlayerServer ? shareScript : hackScript;
        let scriptRam = isPlayerServer ? shareRam : hackRam;

        if (server === "home") {
            // Only kill existing share workers on home so any other scripts stay running
            ns.scriptKill(shareScript, "home");
        } else {
            await ns.scp(activeScript, server);
            ns.killall(server);
        }

        let maxRam = ns.getServerMaxRam(server);
        let usedRam = ns.getServerUsedRam(server);
        let availableRam = maxRam - usedRam;

        if (server === "home") {
            let buffer = maxRam * 0.2;
            availableRam -= buffer;
        }

        let threads = Math.floor(availableRam / scriptRam);

        if (threads > 0) {
            ns.exec(activeScript, server, threads);
            ns.tprint(`${GREEN}SUCCESS: Launched on ${server} with ${threads} threads${RESET}`);
        } else {
            ns.tprint(`${YELLOW}SKIPPED: ${server} - not enough RAM${RESET}`);
        }
    }
}