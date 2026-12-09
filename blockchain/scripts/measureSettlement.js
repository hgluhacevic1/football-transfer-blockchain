// scripts/measureSettlement.js
//
// Mjeri stvarno settlement vrijeme (submission -> confirmation) za N
// izvršenih executeTransfer poziva na Sepolia testnetu, kako je zahtijevano
// metodologijom rada (poglavlje 1.6 i potpoglavlje 7.3). Rezultat: tabela sa
// punim hash-evima i Etherscan linkovima + mean/median/min/max i uzoračka (n-1)
// i populaciona (n) standardna devijacija.
//
// Pokretanje (iz foldera blockchain/):
//   1. u blockchain/.env postaviti PRIVATE_KEY testnog naloga sa Sepolia ETH-om
//      (ALCHEMY_API_KEY i CONTRACT_ADDRESS_FOR_MEASUREMENT su opcionalni)
//   2. npx hardhat run scripts/measureSettlement.js --network sepolia
//
// Napomena: koristi tvoj PRIVATE_KEY iz blockchain/.env (isti nalog koji
// koristiš za deployment). Nalog mora imati dovoljno Sepolia ETH-a da
// pokrije gas za ~2N transakcija (createTransfer + executeTransfer po
// mjerenju) plus N x transferFee. Uz transferFee = 0.001 ETH i N = 15,
// to je najviše ~0.015 ETH u naknadama plus zanemarljiv gas trošak.

const hre = require("hardhat");

const N = 15; // broj mjerenja - promijeni ovdje ako želiš manje/više
const TRANSFER_FEE_ETH = "0.001"; // mala, realno finansirana vrijednost

function mean(arr) {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function median(arr) {
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

// Uzoračka standardna devijacija (dijeli sa n - 1) - koristi se u radu.
function sampleStddev(arr) {
  const m = mean(arr);
  const variance = arr.reduce((sum, x) => sum + (x - m) ** 2, 0) / (arr.length - 1);
  return Math.sqrt(variance);
}

// Populaciona standardna devijacija (dijeli sa n) - ispisuje se radi poređenja.
function populationStddev(arr) {
  const m = mean(arr);
  const variance = arr.reduce((sum, x) => sum + (x - m) ** 2, 0) / arr.length;
  return Math.sqrt(variance);
}

const EXPLORER = "https://sepolia.etherscan.io/tx/";

async function main() {
  const [signer] = await hre.ethers.getSigners();
  if (!signer) {
    console.error(
      "GREŠKA: mjerenje šalje stvarne transakcije na Sepolia mrežu, pa traži nalog sa testnim ETH-om.
" +
      "Postavi PRIVATE_KEY (testni nalog) u blockchain/.env - vidjeti .env.example.
" +
      "Već izvršena mjerenja (15 transakcija) mogu se provjeriti bez ikakvog naloga preko linkova u Prilogu A rada."
    );
    process.exit(1);
  }
  console.log("Koristim nalog:", signer.address);

  const balance = await hre.ethers.provider.getBalance(signer.address);
  console.log("Trenutni balans:", hre.ethers.formatEther(balance), "ETH\n");

  // podrazumijevano: ugovor deployan na Sepolia mreži (v1.0-sepolia)
  const contractAddress =
    process.env.CONTRACT_ADDRESS_FOR_MEASUREMENT || "0x69f5a9858D258567a47Bbbd9eD41818b93970D6c";

  const FootballTransfer = await hre.ethers.getContractFactory("FootballTransfer");
  const contract = FootballTransfer.attach(contractAddress);

  const results = [];

  for (let i = 1; i <= N; i++) {
    console.log(`--- Mjerenje ${i}/${N} ---`);

    // Korak 1: kreiraj mali demo transfer (sve strane = isti nalog, radi
    // jednostavnosti mjerenja - ne utiče na settlement vrijeme koje se mjeri)
    const createTx = await contract.createTransfer(
      signer.address,
      signer.address,
      signer.address,
      signer.address,
      `Mjerenje ${i}`,
      hre.ethers.parseEther(TRANSFER_FEE_ETH),
      10,
      15,
      20
    );
    const createReceipt = await createTx.wait();
    const transferId = await contract.transferCount();

    // Korak 2: izmjeri PRAVO submission -> confirmation vrijeme za executeTransfer
    const submissionTime = Date.now();

    const execTx = await contract.executeTransfer(transferId, {
      value: hre.ethers.parseEther(TRANSFER_FEE_ETH),
    });
    const txHash = execTx.hash;

    const execReceipt = await execTx.wait(); // čeka potvrdu (1 blok)
    const confirmationTime = Date.now();

    const durationSeconds = (confirmationTime - submissionTime) / 1000;

    results.push({
      transferId: transferId.toString(),
      txHash,
      blockNumber: execReceipt.blockNumber,
      durationSeconds,
    });

    console.log(`Transfer ID: ${transferId}`);
    console.log(`Tx hash: ${txHash}`);
    console.log(`Etherscan: ${EXPLORER}${txHash}`);
    console.log(`Blok: ${execReceipt.blockNumber}`);
    console.log(`Trajanje: ${durationSeconds.toFixed(2)}s\n`);
  }

  // Ispis tabele
  console.log("\n=== TABELA REZULTATA (kopiraj u Word) ===\n");
  console.log("| # | Transfer ID | Tx Hash | Blok | Trajanje (s) |");
  console.log("|---|---|---|---|---|");
  results.forEach((r, idx) => {
    console.log(
      `| ${idx + 1} | ${r.transferId} | ${r.txHash} | ${r.blockNumber} | ${r.durationSeconds.toFixed(2)} |`
    );
  });

  console.log("
=== ETHERSCAN LINKOVI ===");
  results.forEach((r, idx) => console.log(`${idx + 1}. ${EXPLORER}${r.txHash}`));

  const durations = results.map((r) => r.durationSeconds);

  console.log("\n=== STATISTIKA ===");
  console.log("Mean:   ", mean(durations).toFixed(2), "s");
  console.log("Median: ", median(durations).toFixed(2), "s");
  console.log("Min:    ", Math.min(...durations).toFixed(2), "s");
  console.log("Max:    ", Math.max(...durations).toFixed(2), "s");
  console.log("Std dev (uzoračka, n-1):   ", sampleStddev(durations).toFixed(2), "s");
  console.log("Std dev (populaciona, n):  ", populationStddev(durations).toFixed(2), "s");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
