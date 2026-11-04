/** @param {NS} ns */
export async function main(ns) {
  ns.disableLog("ALL");
  ns.ui.openTail(); 
  ns.ui.resizeTail(700, 500);

  const TARGET_NODES = 23;

  while (true) {
    let budget = ns.getServerMoneyAvailable("home");
    let numNodes = ns.hacknet.numNodes();
    
    let totalProduction = 0;
    let totalLifetime = 0;
    
    // Drawing the table
    ns.clearLog();
    ns.print("=======================================================================");
    ns.print(` Node amount: ${numNodes} / ${TARGET_NODES}`);
    ns.print("-----------------------------------------------------------------------");
    ns.print(sprintf("| %-3s | %-5s | %-4s | %-5s | %-12s | %-10s |", "ID", "LEVEL", "RAM", "CORES", "$/S", "LIFETIME"));
    ns.print("-----------------------------------------------------------------------");
    
    for (let i = 0; i < numNodes; i++) {
      let stats = ns.hacknet.getNodeStats(i);
      
      // Sum
      totalProduction += stats.production;
      totalLifetime += stats.totalProduction;

      ns.print(sprintf(
        "| %-3d | %-5d | %-3dG | %-5d | %-12s | %-10s |",
        i, stats.level, stats.ram, stats.cores, ns.format.number(stats.production, 2), ns.format.number(stats.totalProduction, 2)
      ));
    }
    
    ns.print("-----------------------------------------------------------------------");
    ns.print(sprintf("| %-26s | %-12s | %-10s |", "OVERALL TOTALS:", ns.format.number(totalProduction, 2), ns.format.number(totalLifetime, 2)));
    ns.print("=======================================================================");


    let bestOption = null;
    let lowestCost = Infinity;

    if (numNodes < TARGET_NODES) {
      let purchaseCost = ns.hacknet.getPurchaseNodeCost();
      if (purchaseCost < budget && purchaseCost < lowestCost) {
        bestOption = { type: "purchase", cost: purchaseCost };
        lowestCost = purchaseCost;
      }
    }

    // Look for the cheapest upgrade available
    for (let i = 0; i < numNodes; i++) {
      let lvlCost = ns.hacknet.getLevelUpgradeCost(i, 1);
      if (lvlCost < budget && lvlCost < lowestCost) {
        bestOption = { type: "level", node: i, cost: lvlCost };
        lowestCost = lvlCost;
      }

      let ramCost = ns.hacknet.getRamUpgradeCost(i, 1);
      if (ramCost < budget && ramCost < lowestCost) {
        bestOption = { type: "ram", node: i, cost: ramCost };
        lowestCost = ramCost;
      }

      let coreCost = ns.hacknet.getCoreUpgradeCost(i, 1);
      if (coreCost < budget && coreCost < lowestCost) {
        bestOption = { type: "core", node: i, cost: coreCost };
        lowestCost = coreCost;
      }
    }

    if (bestOption) {
      if (bestOption.type === "purchase") {
        ns.hacknet.purchaseNode();
      } else if (bestOption.type === "level") {
        ns.hacknet.upgradeLevel(bestOption.node, 1);
      } else if (bestOption.type === "ram") {
        ns.hacknet.upgradeRam(bestOption.node, 1);
      } else if (bestOption.type === "core") {
        ns.hacknet.upgradeCore(bestOption.node, 1);
      }
      
      // Antilag
      await ns.sleep(50);
    } else {
      // If not enough money, wait
      await ns.sleep(1000);
    }
  }
}
