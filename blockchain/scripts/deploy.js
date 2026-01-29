const hre = require("hardhat");

async function main() {
  console.log("Deploying FootballTransfer Contract...");

  const FootballTransfer = await hre.ethers.getContractFactory(
    "FootballTransfer"
  );
  const footballTransfer = await FootballTransfer.deploy();

  await footballTransfer.waitForDeployment();

  const contractAddress = await footballTransfer.getAddress();

  console.log("FootballTransfer deployed to:", contractAddress);
  console.log("Save this address - you'll need it for frontend!");

  console.log("Waiting for block confirmations...");
  await footballTransfer.deploymentTransaction().wait(1);

  console.log("Creating sample transfers...");

  const realMadridAddress = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
  const liverpoolAddress = "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC";
  const playerAddress = "0x90F79bf6EB2c4f870365E785982E1f101E93b906";
  const agentAddress = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65";

  const tx1 = await footballTransfer.createTransfer(
    realMadridAddress,
    liverpoolAddress,
    playerAddress,
    agentAddress,
    "Cristiano Ronaldo",
    hre.ethers.parseEther("80"),
    10,
    15,
    20
  );
  await tx1.wait();
  console.log("Transfer 1 created: Cristiano Ronaldo");

  const tx2 = await footballTransfer.createTransfer(
    liverpoolAddress,
    realMadridAddress,
    playerAddress,
    agentAddress,
    "Lionel Messi",
    hre.ethers.parseEther("100"),
    8,
    20,
    15
  );
  await tx2.wait();
  console.log("Transfer 2 created: Lionel Messi");

  console.log("Deployment complete!");
  console.log("Contract Address:", contractAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
