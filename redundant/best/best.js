import { buildNetwork, networkToServerList, disableLogs } from './utils.js'

//redundant and pretty bad honestly, but it needs to be next to utils so it just stays here

export async function main(ns) {
  disableLogs(ns);

  //List of nuked servers
  const network = buildNetwork(ns)
  const networkList = networkToServerList(network)
  const nuked = networkList.filter((server) => ns.hasRootAccess(server))

  //Finding the host with the biggest lvl
  let maxlvl = 1
  let curlvl = 1
  let hostname = "n00dles"
  for (const host of nuked) {
    curlvl = ns.getServerRequiredHackingLevel(host)
    if (curlvl > maxlvl && host != "I.I.I.I" && host != "CSEC" && host != "avmnite-02h") {
      maxlvl = curlvl
      hostname = host
    }
  }

  while (true) {
    await ns.grow(hostname);
    await ns.weaken(hostname);
    await ns.hack(hostname);
  }
}