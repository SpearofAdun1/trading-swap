// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title TradingNFT
 * @dev NFT contract for Trading Swap - Issues NFTs based on trading milestones
 * Milestone-based system: Bronze (10), Silver (50), Gold (100), Legendary (500)
 */
contract TradingNFT is ERC721, ERC721URIStorage, Ownable {
    uint256 private _tokenIdCounter;

    // NFT Tier enum
    enum NFTTier {
        BRONZE,      // 10 trades
        SILVER,      // 50 trades
        GOLD,        // 100 trades
        LEGENDARY,   // 500 trades
        SPECIAL      // Special meme NFTs
    }

    // User trading statistics
    struct UserStats {
        uint256 totalTrades;          // Total number of trades executed
        uint256 wins;                 // Number of profitable trades
        int256 totalProfitPercent;    // Cumulative profit/loss in percentage
        uint256 currentWinStreak;     // Current consecutive wins
        uint256 currentLossStreak;    // Current consecutive losses
        uint256 longestWinStreak;     // Best win streak achieved
        uint256 longestLossStreak;    // Worst loss streak
        uint256 oneMinTrades;         // Trades with 1min timer
        uint256 threeMinTrades;       // Trades with 3min timer
        uint256 fiveMinTrades;        // Trades with 5min timer
        uint256 tenMinTrades;         // Trades with 10min timer
        uint256 lastTradeTimestamp;   // Last trade execution time
    }

    // NFT metadata
    struct NFTMetadata {
        NFTTier tier;
        uint256 mintedAt;
        uint256 tradesAtMint;
        uint256 winRateAtMint;
        string specialType;  // For special meme NFTs
    }

    // Milestone requirements
    uint256 public constant BRONZE_MILESTONE = 10;
    uint256 public constant SILVER_MILESTONE = 50;
    uint256 public constant GOLD_MILESTONE = 100;
    uint256 public constant LEGENDARY_MILESTONE = 500;

    // Mappings
    mapping(address => UserStats) public userStats;
    mapping(address => mapping(NFTTier => bool)) public hasMintedTier;
    mapping(uint256 => NFTMetadata) public nftMetadata;
    mapping(address => uint256[]) public userNFTs;

    // Special NFT triggers
    uint256 public constant PAPER_HANDS_STREAK = 10;  // 10 consecutive losses
    uint256 public constant DIAMOND_HANDS_STREAK = 5;  // 5 consecutive wins
    uint256 public constant SPEED_DEMON_COUNT = 100;   // 100 one-minute trades

    // Events
    event TradeExecuted(
        address indexed user,
        bool isWin,
        int256 profitPercent,
        uint8 timerMinutes,
        uint256 totalTrades
    );
    
    event MilestoneReached(
        address indexed user,
        NFTTier tier,
        uint256 tokenId,
        uint256 totalTrades
    );

    event SpecialNFTMinted(
        address indexed user,
        string specialType,
        uint256 tokenId
    );

    constructor() ERC721("Trading Swap NFT", "TSNFT") Ownable(msg.sender) {}

    /**
     * @dev Record a trade execution and check for milestone achievements
     * @param user Address of the trader
     * @param isWin Whether the trade was profitable
     * @param profitPercent Profit/loss percentage (can be negative)
     * @param timerMinutes Timer used (1, 3, 5, or 10)
     */
    function recordTrade(
        address user,
        bool isWin,
        int256 profitPercent,
        uint8 timerMinutes
    ) external onlyOwner {
        require(
            timerMinutes == 1 || timerMinutes == 3 || 
            timerMinutes == 5 || timerMinutes == 10,
            "Invalid timer"
        );

        UserStats storage stats = userStats[user];
        stats.totalTrades++;
        stats.totalProfitPercent += profitPercent;
        stats.lastTradeTimestamp = block.timestamp;

        // Update timer-specific counts
        if (timerMinutes == 1) stats.oneMinTrades++;
        else if (timerMinutes == 3) stats.threeMinTrades++;
        else if (timerMinutes == 5) stats.fiveMinTrades++;
        else if (timerMinutes == 10) stats.tenMinTrades++;

        // Update win/loss streaks
        if (isWin) {
            stats.wins++;
            stats.currentWinStreak++;
            stats.currentLossStreak = 0;
            
            if (stats.currentWinStreak > stats.longestWinStreak) {
                stats.longestWinStreak = stats.currentWinStreak;
            }
        } else {
            stats.currentLossStreak++;
            stats.currentWinStreak = 0;
            
            if (stats.currentLossStreak > stats.longestLossStreak) {
                stats.longestLossStreak = stats.currentLossStreak;
            }
        }

        emit TradeExecuted(user, isWin, profitPercent, timerMinutes, stats.totalTrades);

        // Check for milestone achievements
        _checkMilestones(user);
        
        // Check for special NFT conditions
        _checkSpecialNFTs(user);
    }

    /**
     * @dev Internal function to check and mint milestone NFTs
     */
    function _checkMilestones(address user) internal {
        UserStats memory stats = userStats[user];

        // Bronze - 10 trades
        if (stats.totalTrades >= BRONZE_MILESTONE && !hasMintedTier[user][NFTTier.BRONZE]) {
            _mintMilestoneNFT(user, NFTTier.BRONZE);
        }

        // Silver - 50 trades
        if (stats.totalTrades >= SILVER_MILESTONE && !hasMintedTier[user][NFTTier.SILVER]) {
            _mintMilestoneNFT(user, NFTTier.SILVER);
        }

        // Gold - 100 trades
        if (stats.totalTrades >= GOLD_MILESTONE && !hasMintedTier[user][NFTTier.GOLD]) {
            _mintMilestoneNFT(user, NFTTier.GOLD);
        }

        // Legendary - 500 trades
        if (stats.totalTrades >= LEGENDARY_MILESTONE && !hasMintedTier[user][NFTTier.LEGENDARY]) {
            _mintMilestoneNFT(user, NFTTier.LEGENDARY);
        }
    }

    /**
     * @dev Internal function to check and mint special meme NFTs
     */
    function _checkSpecialNFTs(address user) internal {
        UserStats memory stats = userStats[user];

        // Paper Hands - 10 consecutive losses
        if (stats.currentLossStreak == PAPER_HANDS_STREAK) {
            _mintSpecialNFT(user, "Paper Hands");
        }

        // Diamond Hands - 5 consecutive wins
        if (stats.currentWinStreak == DIAMOND_HANDS_STREAK) {
            _mintSpecialNFT(user, "Diamond Hands");
        }

        // Speed Demon - 100 one-minute trades
        if (stats.oneMinTrades == SPEED_DEMON_COUNT) {
            _mintSpecialNFT(user, "Speed Demon");
        }
    }

    /**
     * @dev Mint a milestone NFT
     */
    function _mintMilestoneNFT(address user, NFTTier tier) internal {
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;

        _safeMint(user, tokenId);
        hasMintedTier[user][tier] = true;

        UserStats memory stats = userStats[user];
        uint256 winRate = stats.totalTrades > 0 
            ? (stats.wins * 100) / stats.totalTrades 
            : 0;

        nftMetadata[tokenId] = NFTMetadata({
            tier: tier,
            mintedAt: block.timestamp,
            tradesAtMint: stats.totalTrades,
            winRateAtMint: winRate,
            specialType: ""
        });

        userNFTs[user].push(tokenId);

        emit MilestoneReached(user, tier, tokenId, stats.totalTrades);
    }

    /**
     * @dev Mint a special meme NFT
     */
    function _mintSpecialNFT(address user, string memory specialType) internal {
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;

        _safeMint(user, tokenId);

        UserStats memory stats = userStats[user];
        uint256 winRate = stats.totalTrades > 0 
            ? (stats.wins * 100) / stats.totalTrades 
            : 0;

        nftMetadata[tokenId] = NFTMetadata({
            tier: NFTTier.SPECIAL,
            mintedAt: block.timestamp,
            tradesAtMint: stats.totalTrades,
            winRateAtMint: winRate,
            specialType: specialType
        });

        userNFTs[user].push(tokenId);

        emit SpecialNFTMinted(user, specialType, tokenId);
    }

    /**
     * @dev Get user's trading statistics
     */
    function getUserStats(address user) external view returns (UserStats memory) {
        return userStats[user];
    }

    /**
     * @dev Get user's NFT collection
     */
    function getUserNFTs(address user) external view returns (uint256[] memory) {
        return userNFTs[user];
    }

    /**
     * @dev Get NFT metadata
     */
    function getNFTMetadata(uint256 tokenId) external view returns (NFTMetadata memory) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        return nftMetadata[tokenId];
    }

    /**
     * @dev Calculate current win rate for a user
     */
    function getWinRate(address user) external view returns (uint256) {
        UserStats memory stats = userStats[user];
        if (stats.totalTrades == 0) return 0;
        return (stats.wins * 100) / stats.totalTrades;
    }

    /**
     * @dev Get progress to next milestone
     */
    function getNextMilestone(address user) external view returns (
        NFTTier nextTier,
        uint256 currentProgress,
        uint256 required,
        uint256 progressPercent
    ) {
        UserStats memory stats = userStats[user];
        
        if (stats.totalTrades < BRONZE_MILESTONE) {
            return (
                NFTTier.BRONZE,
                stats.totalTrades,
                BRONZE_MILESTONE,
                (stats.totalTrades * 100) / BRONZE_MILESTONE
            );
        } else if (stats.totalTrades < SILVER_MILESTONE) {
            return (
                NFTTier.SILVER,
                stats.totalTrades,
                SILVER_MILESTONE,
                (stats.totalTrades * 100) / SILVER_MILESTONE
            );
        } else if (stats.totalTrades < GOLD_MILESTONE) {
            return (
                NFTTier.GOLD,
                stats.totalTrades,
                GOLD_MILESTONE,
                (stats.totalTrades * 100) / GOLD_MILESTONE
            );
        } else if (stats.totalTrades < LEGENDARY_MILESTONE) {
            return (
                NFTTier.LEGENDARY,
                stats.totalTrades,
                LEGENDARY_MILESTONE,
                (stats.totalTrades * 100) / LEGENDARY_MILESTONE
            );
        } else {
            return (NFTTier.LEGENDARY, stats.totalTrades, LEGENDARY_MILESTONE, 100);
        }
    }

    // Override required functions
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
