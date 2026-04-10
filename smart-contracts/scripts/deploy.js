const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);

  const Voting = await hre.ethers.getContractFactory("Voting");
  const voting = await Voting.deploy();

  await voting.waitForDeployment();
  const address = await voting.getAddress();

  console.log("Voting contract deployed to:", address);

  // Add some sample candidates
  console.log("Adding sample candidates...");
  let tx = await voting.addCandidate("Alice (Candidate A)");
  await tx.wait();
  tx = await voting.addCandidate("Bob (Candidate B)");
  await tx.wait();
  tx = await voting.addCandidate("Charlie (Candidate C)");
  await tx.wait();

  console.log("Candidates added successfully!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
