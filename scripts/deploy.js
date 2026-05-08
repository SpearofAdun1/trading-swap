const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying Trading Swap contracts to Mantle Sepolia...\n");

  // Deploy TradingNFT first
  console.log("📦 Deploying TradingNFT...");
  const TradingNFT = await hre.ethers.getContractFactory("TradingNFT");
  const tradingNFT = await TradingNFT.deploy();
  await tradingNFT.waitForDeployment();
  const nftAddress = await tradingNFT.getAddress();
  console.log("✅ TradingNFT deployed to:", nftAddress);

  // Deploy TradingEngine with NFT address
  console.log("\n📦 Deploying TradingEngine...");
  const TradingEngine = await hre.ethers.getContractFactory("TradingEngine");
  const tradingEngine = await TradingEngine.deploy(nftAddress);
  await tradingEngine.waitForDeployment();
  const engineAddress = await tradingEngine.getAddress();
  console.log("✅ TradingEngine deployed to:", engineAddress);

  // Set TradingEngine as owner in TradingNFT
  console.log("\n⚙️  Configuring contracts...");
  const setOwnerTx = await tradingNFT.transferOwnership(engineAddress);
  await setOwnerTx.wait();
  console.log("✅ TradingEngine set as TradingNFT owner");

  // Summary
  console.log("\n🎉 Deployment Complete!\n");
  console.log("📋 Contract Addresses:");
  console.log("   TradingNFT:    ", nftAddress);
  console.log("   TradingEngine: ", engineAddress);
  console.log("\n📝 Next Steps:");
  console.log("1. Verify contracts on Mantle Explorer:");
  console.log(`   npx hardhat verify --network mantleSepolia ${nftAddress}`);
  console.log(`   npx hardhat verify --network mantleSepolia ${engineAddress} ${nftAddress}`);
  console.log("\n2. Update frontend/.env with these addresses");
  console.log("\n3. Test deposit and trading functions");

  // Save deployment info
  const fs = require('fs');
  const deploymentInfo = {
    network: "Mantle Sepolia Testnet",
    chainId: 5003,
    timestamp: new Date().toISOString(),
    contracts: {
      TradingNFT: nftAddress,
      TradingEngine: engineAddress
    }
  };
  
  fs.writeFileSync(
    'deployment.json',
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("\n💾 Deployment info saved to deployment.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
