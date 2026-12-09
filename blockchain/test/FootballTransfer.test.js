const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("FootballTransfer Contract", function () {
  let footballTransfer;
  let owner, sellingClub, buyingClub, player, agent;

  beforeEach(async function () {
    // Dobavi test račune
    [owner, sellingClub, buyingClub, player, agent] = await ethers.getSigners();

    // Deploy contract
    const FootballTransfer = await ethers.getContractFactory(
      "FootballTransfer",
    );
    footballTransfer = await FootballTransfer.deploy();
    await footballTransfer.waitForDeployment();
  });

  describe("Kreiranje transfera", function () {
    it("Treba uspješno kreirati novi transfer", async function () {
      const transferFee = ethers.parseEther("50"); // 50 ETH

      await footballTransfer.createTransfer(
        sellingClub.address,
        buyingClub.address,
        player.address,
        agent.address,
        "Cristiano Ronaldo",
        transferFee,
        10, // 10% provizija agenta
        15, // 15% bonus igrača
        20, // 20% od naredne prodaje
      );

      const transferCount = await footballTransfer.transferCount();
      expect(transferCount).to.equal(1);

      const transfer = await footballTransfer.getTransfer(1);
      expect(transfer.playerName).to.equal("Cristiano Ronaldo");
      expect(transfer.transferFee).to.equal(transferFee);
    });

    it("Treba odbiti transfer sa visokom provizijom agenta", async function () {
      const transferFee = ethers.parseEther("50");

      await expect(
        footballTransfer.createTransfer(
          sellingClub.address,
          buyingClub.address,
          player.address,
          agent.address,
          "Test Player",
          transferFee,
          25, // 25% - previše!
          10,
          20,
        ),
      ).to.be.revertedWith("Provizija agenta ne moze biti veca od 20%");
    });

    it("Treba odbiti transfer sa nultom cijenom", async function () {
      await expect(
        footballTransfer.createTransfer(
          sellingClub.address,
          buyingClub.address,
          player.address,
          agent.address,
          "Test Player",
          0, // Nula!
          10,
          10,
          20,
        ),
      ).to.be.revertedWith("Transferna naknada mora biti veca od 0");
    });

    it("Treba odbiti transfer sa visokim bonusom igrača", async function () {
      await expect(
        footballTransfer.createTransfer(
          sellingClub.address,
          buyingClub.address,
          player.address,
          agent.address,
          "Test Player",
          ethers.parseEther("50"),
          10,
          35,
          20,
        ),
      ).to.be.revertedWith("Bonus igraca ne moze biti veci od 30%");
    });

    it("Treba odbiti transfer sa visokim sell-on procentom", async function () {
      await expect(
        footballTransfer.createTransfer(
          sellingClub.address,
          buyingClub.address,
          player.address,
          agent.address,
          "Test Player",
          ethers.parseEther("50"),
          10,
          15,
          55,
        ),
      ).to.be.revertedWith(
        "Procenat od naredne prodaje ne moze biti veci od 50%",
      );
    });

    it("Treba odbiti transfer sa nultom adresom učesnika", async function () {
      await expect(
        footballTransfer.createTransfer(
          ethers.ZeroAddress,
          buyingClub.address,
          player.address,
          agent.address,
          "Test Player",
          ethers.parseEther("50"),
          10,
          15,
          20,
        ),
      ).to.be.revertedWith("Nevalidna adresa prodavca");
    });
  });

  describe("Izvršavanje transfera", function () {
    let transferId;
    const transferFee = ethers.parseEther("100"); // 100 ETH

    beforeEach(async function () {
      // Kreiraj transfer prije svakog testa
      await footballTransfer.createTransfer(
        sellingClub.address,
        buyingClub.address,
        player.address,
        agent.address,
        "Lionel Messi",
        transferFee,
        10, // 10% agent
        20, // 20% player
        15, // 15% sell-on
      );

      transferId = 1;
    });

    it("Treba uspješno izvršiti transfer i distribuirati sredstva", async function () {
      // Provjeri balanse prije transfera
      const sellingClubBalanceBefore = await ethers.provider.getBalance(
        sellingClub.address,
      );
      const agentBalanceBefore = await ethers.provider.getBalance(
        agent.address,
      );
      const playerBalanceBefore = await ethers.provider.getBalance(
        player.address,
      );

      // Izvrši transfer od strane kupujućeg kluba
      await footballTransfer.connect(buyingClub).executeTransfer(transferId, {
        value: transferFee,
      });

      // Provjeri balanse poslije
      const sellingClubBalanceAfter = await ethers.provider.getBalance(
        sellingClub.address,
      );
      const agentBalanceAfter = await ethers.provider.getBalance(agent.address);
      const playerBalanceAfter = await ethers.provider.getBalance(
        player.address,
      );

      // Agent treba dobiti 10% od 100 ETH = 10 ETH
      const expectedAgentAmount = ethers.parseEther("10");
      expect(agentBalanceAfter - agentBalanceBefore).to.equal(
        expectedAgentAmount,
      );

      // Igrač treba dobiti 20% = 20 ETH
      const expectedPlayerAmount = ethers.parseEther("20");
      expect(playerBalanceAfter - playerBalanceBefore).to.equal(
        expectedPlayerAmount,
      );

      // Klub treba dobiti ostatak: 70 ETH
      const expectedClubAmount = ethers.parseEther("70");
      expect(sellingClubBalanceAfter - sellingClubBalanceBefore).to.equal(
        expectedClubAmount,
      );

      // Provjeri da je transfer označen kao završen
      const transfer = await footballTransfer.getTransfer(transferId);
      expect(transfer.isCompleted).to.be.true;
    });

    it("Treba odbiti izvršavanje od strane neovlašćenog računa", async function () {
      await expect(
        footballTransfer.connect(sellingClub).executeTransfer(transferId, {
          value: transferFee,
        }),
      ).to.be.revertedWith("Samo kupujuci klub moze izvrsiti transfer");
    });

    it("Treba odbiti izvršavanje sa nedovoljnim sredstvima", async function () {
      const insufficientAmount = ethers.parseEther("50"); // Samo 50 ETH umjesto 100

      await expect(
        footballTransfer.connect(buyingClub).executeTransfer(transferId, {
          value: insufficientAmount,
        }),
      ).to.be.revertedWith("Nedovoljno sredstava za transfer");
    });

    it("Treba odbiti dvostruko izvršenje istog transfera", async function () {
      await footballTransfer.connect(buyingClub).executeTransfer(transferId, {
        value: transferFee,
      });

      await expect(
        footballTransfer.connect(buyingClub).executeTransfer(transferId, {
          value: transferFee,
        }),
      ).to.be.revertedWith("Transfer je vec zavrsen");
    });
  });

  describe("IPFS Document Upload", function () {
    it("Treba uspješno uploadovati IPFS hash", async function () {
      const transferFee = ethers.parseEther("50");

      await footballTransfer.createTransfer(
        sellingClub.address,
        buyingClub.address,
        player.address,
        agent.address,
        "Test Player",
        transferFee,
        10,
        15,
        20,
      );

      const ipfsHash = "QmXyz123..."; // Mock IPFS hash
      await footballTransfer.uploadDocument(1, ipfsHash);

      const transfer = await footballTransfer.getTransfer(1);
      expect(transfer.ipfsHash).to.equal(ipfsHash);
    });
  });

  describe("Kalkulacija provizija", function () {
    it("Treba tačno izračunati raspodjelu sredstava", async function () {
      const transferFee = ethers.parseEther("100");

      await footballTransfer.createTransfer(
        sellingClub.address,
        buyingClub.address,
        player.address,
        agent.address,
        "Test Player",
        transferFee,
        10, // 10%
        20, // 20%
        15,
      );

      const [agentAmount, playerAmount, clubAmount] =
        await footballTransfer.calculateCommissions(1);

      expect(agentAmount).to.equal(ethers.parseEther("10"));
      expect(playerAmount).to.equal(ethers.parseEther("20"));
      expect(clubAmount).to.equal(ethers.parseEther("70"));
    });
  });

  describe("Dohvaćanje svih transfera", function () {
    it("Treba vratiti sve kreirane transfere", async function () {
      const transferFee1 = ethers.parseEther("50");
      const transferFee2 = ethers.parseEther("80");

      await footballTransfer.createTransfer(
        sellingClub.address,
        buyingClub.address,
        player.address,
        agent.address,
        "Player 1",
        transferFee1,
        10,
        15,
        20,
      );

      await footballTransfer.createTransfer(
        sellingClub.address,
        buyingClub.address,
        player.address,
        agent.address,
        "Player 2",
        transferFee2,
        8,
        12,
        18,
      );

      const allTransfers = await footballTransfer.getAllTransfers();
      expect(allTransfers.length).to.equal(2);
      expect(allTransfers[0].playerName).to.equal("Player 1");
      expect(allTransfers[1].playerName).to.equal("Player 2");
    });

    it("Treba vratiti prazan struct za nepostojeći transferId (poznato ograničenje)", async function () {
      const transfer = await footballTransfer.getTransfer(999);
      expect(transfer.playerName).to.equal("");
      // Napomena: ovo dokumentuje da funkcija NE baca grešku za nevalidan ID,
      // vec vraca zero-valued struct — poznato ograničenje, v. 5.2.2
    });
  });
});
