export async function main(ns) {

    // Put any server into the target field and this will give you a list of commands to connect to that server
    // kinda redundant with my new nuke.js auto backdoor feature but its still fine to find some random server you might want

    // all servers you need to backdoor for factions
    
    // CSEC 
    // avmnite-02h
    // I.I.I.I
    // run4theh111z
    // fulcrumassets 

    const target = ns.args[0]; 
    
    let visited = new Set();
    let path = [];

    function dfs(current) {
        visited.add(current);
        path.push(current);

        if (current === target) {
            return true;
        }

        let neighbors = ns.scan(current);
        for (let nextServer of neighbors) {
            if (!visited.has(nextServer)) {
                if (dfs(nextServer)) return true;
            }
        }

        path.pop();
        return false;
    }

    if (dfs("home")) {
        ns.tprint("Path found: " + path.join(" -> "));
        
        let commandChain = path.map(server => `connect ${server}`).join("; ");
        ns.tprint("Copy-paste this to connect: \n" + commandChain);
    } else {
        ns.tprint(`Server '${target}' not found.`);
    }
}