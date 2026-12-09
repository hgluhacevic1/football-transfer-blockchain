// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title FootballTransfer
 * @dev Smart contract za upravljanje transferima fudbalera sa automatskim plaćanjima
 */
contract FootballTransfer is ReentrancyGuard  {
    
    // Struktura transfera
    struct Transfer {
        uint256 transferId;
        address payable sellingClub;      // Klub prodavac
        address payable buyingClub;       // Klub kupac
        address payable player;           // Igrač
        address payable agent;            // Agent
        string playerName;                // Ime igrača
        uint256 transferFee;              // Osnovna transferna naknada (u wei)
        uint256 agentCommission;          // Provizija agenta (u procentima, npr. 10 = 10%)
        uint256 playerBonus;              // Bonus za igrača (u procentima)
        uint256 sellOnPercentage;         // Procenat od naredne prodaje
        uint256 timestamp;                // Vrijeme kreiranja
        bool isCompleted;                 // Da li je transfer završen
        string ipfsHash;                  // IPFS hash ugovora
    }
    
    // Mapiranje transfera
    mapping(uint256 => Transfer) public transfers;
    uint256 public transferCount;
    
    // Eventi
    event TransferCreated(
        uint256 indexed transferId,
        address indexed sellingClub,
        address indexed buyingClub,
        string playerName,
        uint256 transferFee
    );
    
    event TransferCompleted(
        uint256 indexed transferId,
        uint256 totalPaid,
        uint256 clubReceived,
        uint256 agentReceived,
        uint256 playerReceived
    );
    
    event DocumentUploaded(
        uint256 indexed transferId,
        string ipfsHash
    );
    
    // Modifikator: samo kupujući klub može izvršiti transfer
    modifier onlyBuyingClub(uint256 _transferId) {
        require(msg.sender == transfers[_transferId].buyingClub, "Samo kupujuci klub moze izvrsiti transfer");
        _;
    }
    
    // Modifikator: transfer nije već završen
    modifier notCompleted(uint256 _transferId) {
        require(!transfers[_transferId].isCompleted, "Transfer je vec zavrsen");
        _;
    }
    
    /**
     * @dev Kreira novi transfer
     * @param _sellingClub Adresa kluba prodavca
     * @param _buyingClub Adresa kluba kupca
     * @param _player Adresa igrača
     * @param _agent Adresa agenta
     * @param _playerName Ime igrača
     * @param _transferFee Transferna naknada u wei
     * @param _agentCommission Provizija agenta (%)
     * @param _playerBonus Bonus igrača (%)
     * @param _sellOnPercentage Procenat od naredne prodaje (%)
     */
    function createTransfer(
        address payable _sellingClub,
        address payable _buyingClub,
        address payable _player,
        address payable _agent,
        string memory _playerName,
        uint256 _transferFee,
        uint256 _agentCommission,
        uint256 _playerBonus,
        uint256 _sellOnPercentage
    ) public returns (uint256) {
        require(_sellingClub != address(0), "Nevalidna adresa prodavca");
        require(_buyingClub != address(0), "Nevalidna adresa kupca");
        require(_player != address(0), "Nevalidna adresa igraca");
        require(_agent != address(0), "Nevalidna adresa agenta");
        require(_transferFee > 0, "Transferna naknada mora biti veca od 0");
        require(_agentCommission <= 20, "Provizija agenta ne moze biti veca od 20%");
        require(_playerBonus <= 30, "Bonus igraca ne moze biti veci od 30%");
        require(_sellOnPercentage <= 50, "Procenat od naredne prodaje ne moze biti veci od 50%");
        
        transferCount++;
        
        transfers[transferCount] = Transfer({
            transferId: transferCount,
            sellingClub: _sellingClub,
            buyingClub: _buyingClub,
            player: _player,
            agent: _agent,
            playerName: _playerName,
            transferFee: _transferFee,
            agentCommission: _agentCommission,
            playerBonus: _playerBonus,
            sellOnPercentage: _sellOnPercentage,
            timestamp: block.timestamp,
            isCompleted: false,
            ipfsHash: ""
        });
        
        emit TransferCreated(
            transferCount,
            _sellingClub,
            _buyingClub,
            _playerName,
            _transferFee
        );
        
        return transferCount;
    }
    
    /**
     * @dev Upload IPFS hash dokumenta za transfer
     */
    function uploadDocument(uint256 _transferId, string memory _ipfsHash) 
        public 
        notCompleted(_transferId) 
    {
        require(bytes(_ipfsHash).length > 0, "IPFS hash ne moze biti prazan");
        
        transfers[_transferId].ipfsHash = _ipfsHash;
        
        emit DocumentUploaded(_transferId, _ipfsHash);
    }
    
    /**
     * @dev Izvršava transfer i automatski distribuira sredstva
     * Kupujući klub šalje ukupan iznos, koji se automatski dijeli
     */
    function executeTransfer(uint256 _transferId) 
        public 
        payable
        nonReentrant
        onlyBuyingClub(_transferId)
        notCompleted(_transferId)
    {
        Transfer storage transfer = transfers[_transferId];
        
        require(msg.value >= transfer.transferFee, "Nedovoljno sredstava za transfer");
        
        // Izračunaj raspodjelu sredstava
        uint256 agentAmount = (transfer.transferFee * transfer.agentCommission) / 100;
        uint256 playerAmount = (transfer.transferFee * transfer.playerBonus) / 100;
        uint256 clubAmount = transfer.transferFee - agentAmount - playerAmount;
        
        // Izvrši plaćanja
        transfer.sellingClub.transfer(clubAmount);
        transfer.agent.transfer(agentAmount);
        transfer.player.transfer(playerAmount);
        
        // Vrati višak ako postoji
        if (msg.value > transfer.transferFee) {
            payable(msg.sender).transfer(msg.value - transfer.transferFee);
        }
        
        // Označi kao završen
        transfer.isCompleted = true;
        
        emit TransferCompleted(
            _transferId,
            transfer.transferFee,
            clubAmount,
            agentAmount,
            playerAmount
        );
    }
    
    /**
     * @dev Vraća informacije o transferu
     */
    function getTransfer(uint256 _transferId) public view returns (
        address sellingClub,
        address buyingClub,
        address player,
        string memory playerName,
        uint256 transferFee,
        bool isCompleted,
        string memory ipfsHash
    ) {
        Transfer memory transfer = transfers[_transferId];
        return (
            transfer.sellingClub,
            transfer.buyingClub,
            transfer.player,
            transfer.playerName,
            transfer.transferFee,
            transfer.isCompleted,
            transfer.ipfsHash
        );
    }
    
    /**
     * @dev Vraća sve transfere (za frontend prikaz)
     */
    function getAllTransfers() public view returns (Transfer[] memory) {
        Transfer[] memory allTransfers = new Transfer[](transferCount);
        
        for (uint256 i = 1; i <= transferCount; i++) {
            allTransfers[i - 1] = transfers[i];
        }
        
        return allTransfers;
    }
    
    /**
     * @dev Provjera koliko bi agent dobio za određeni transfer
     */
    function calculateCommissions(uint256 _transferId) public view returns (
        uint256 agentAmount,
        uint256 playerAmount,
        uint256 clubAmount
    ) {
        Transfer memory transfer = transfers[_transferId];
        
        agentAmount = (transfer.transferFee * transfer.agentCommission) / 100;
        playerAmount = (transfer.transferFee * transfer.playerBonus) / 100;
        clubAmount = transfer.transferFee - agentAmount - playerAmount;
        
        return (agentAmount, playerAmount, clubAmount);
    }
}