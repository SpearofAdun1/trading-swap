// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./interfaces/ITradingNFT.sol";

/**
 * @title TradingEngine
 * @dev Main trading execution contract for Trading Swap
 * Handles deposits, trade execution, and profit/loss distribution
 */
contract TradingEngine is Ownable, ReentrancyGuard {
    
    ITradingNFT public tradingNFT;

    // Timer options in seconds
    uint256 public constant ONE_MIN = 60;
    uint256 public constant THREE_MIN = 180;
    uint256 public constant FIVE_MIN = 300;
    uint256 public constant TEN_MIN = 600;

    // Trading parameters
    uint256 public minTradeAmount = 0.001 ether;  // Minimum trade size
    uint256 public maxTradeAmount = 1 ether;      // Maximum trade size
    uint256 public platformFee = 50;              // 0.5% (in basis points)

    // User balances
    mapping(address => uint256) public userBalances;
    
    // Active trade tracking
    struct Trade {
        address user;
        string tokenPair;        // e.g., "BTC/USDT"
        uint256 amount;
        uint256 entryPrice;      // Price at trade start (scaled by 1e8)
        uint256 targetPrice;     // AI predicted price
        uint256 startTime;
        uint256 duration;        // Timer duration in seconds
        bool isLong;            // true = betting price goes up
        bool isActive;
        bool isSettled;
    }

    mapping(bytes32 => Trade) public trades;
    mapping(address => bytes32[]) public userTrades;
    
    uint256 public totalActiveTrades;
    uint256 public totalVolume;

    // Events
    event Deposit(address indexed user, uint256 amount);
    event Withdraw(address indexed user, uint256 amount);
    
    event TradeOpened(
        bytes32 indexed tradeId,
        address indexed user,
        string tokenPair,
        uint256 amount,
        uint256 entryPrice,
        uint256 targetPrice,
        uint256 duration,
        bool isLong
    );
    
    event TradeSettled(
        bytes32 indexed tradeId,
        address indexed user,
        bool isWin,
        int256 profitPercent,
        uint256 finalPrice
    );

    constructor(address _tradingNFT) Ownable(msg.sender) {
        tradingNFT = ITradingNFT(_tradingNFT);
    }

    /**
     * @dev Deposit funds for trading
     */
    function deposit() external payable {
        require(msg.value > 0, "Must deposit some ETH");
        userBalances[msg.sender] += msg.value;
        emit Deposit(msg.sender, msg.value);
    }

    /**
     * @dev Withdraw available balance
     */
    function withdraw(uint256 amount) external nonReentrant {
        require(userBalances[msg.sender] >= amount, "Insufficient balance");
        
        userBalances[msg.sender] -= amount;
        
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Transfer failed");
        
        emit Withdraw(msg.sender, amount);
    }

    /**
     * @dev Open a new trade based on AI recommendation
     * @param tokenPair Trading pair (e.g., "BTC/USDT")
     * @param amount Trade amount in wei
     * @param entryPrice Current price (scaled by 1e8)
     * @param targetPrice AI predicted price (scaled by 1e8)
     * @param durationMinutes Timer duration (1, 3, 5, or 10)
     * @param isLong true if betting price goes up, false if down
     */
    function openTrade(
        string memory tokenPair,
        uint256 amount,
        uint256 entryPrice,
        uint256 targetPrice,
        uint8 durationMinutes,
        bool isLong
    ) external nonReentrant returns (bytes32) {
        require(amount >= minTradeAmount && amount <= maxTradeAmount, "Invalid trade amount");
        require(userBalances[msg.sender] >= amount, "Insufficient balance");
        require(
            durationMinutes == 1 || durationMinutes == 3 || 
            durationMinutes == 5 || durationMinutes == 10,
            "Invalid duration"
        );

        uint256 duration;
        if (durationMinutes == 1) duration = ONE_MIN;
        else if (durationMinutes == 3) duration = THREE_MIN;
        else if (durationMinutes == 5) duration = FIVE_MIN;
        else duration = TEN_MIN;

        // Generate unique trade ID
        bytes32 tradeId = keccak256(
            abi.encodePacked(
                msg.sender,
                tokenPair,
                block.timestamp,
                totalActiveTrades
            )
        );

        // Lock user funds
        userBalances[msg.sender] -= amount;

        // Create trade
        trades[tradeId] = Trade({
            user: msg.sender,
            tokenPair: tokenPair,
            amount: amount,
            entryPrice: entryPrice,
            targetPrice: targetPrice,
            startTime: block.timestamp,
            duration: duration,
            isLong: isLong,
            isActive: true,
            isSettled: false
        });

        userTrades[msg.sender].push(tradeId);
        totalActiveTrades++;
        totalVolume += amount;

        emit TradeOpened(
            tradeId,
            msg.sender,
            tokenPair,
            amount,
            entryPrice,
            targetPrice,
            duration,
            isLong
        );

        return tradeId;
    }

    /**
     * @dev Settle a trade after timer expires
     * @param tradeId ID of the trade to settle
     * @param finalPrice Actual price at settlement (scaled by 1e8)
     */
    function settleTrade(
        bytes32 tradeId,
        uint256 finalPrice
    ) external nonReentrant {
        Trade storage trade = trades[tradeId];

        require(trade.isActive, "Trade not active");
        require(!trade.isSettled, "Trade already settled");
        require(block.timestamp >= trade.startTime + trade.duration, "Trade not expired");
        require(msg.sender == trade.user || msg.sender == owner(), "Not authorized");

        trade.isActive = false;
        trade.isSettled = true;
        totalActiveTrades--;

        // Calculate profit/loss (avoid uint256 underflow by always subtracting smaller from larger)
        bool isWin;
        int256 profitPercent;
        uint256 payout;
        uint256 absDiffBps;

        if (finalPrice >= trade.entryPrice) {
            absDiffBps = ((finalPrice - trade.entryPrice) * 10000) / trade.entryPrice;
            isWin = trade.isLong; // LONG wins when price goes up
            profitPercent = trade.isLong ? int256(absDiffBps) : -int256(absDiffBps);
        } else {
            absDiffBps = ((trade.entryPrice - finalPrice) * 10000) / trade.entryPrice;
            isWin = !trade.isLong; // SHORT wins when price goes down
            profitPercent = trade.isLong ? -int256(absDiffBps) : int256(absDiffBps);
        }

        if (isWin) {
            // Calculate profit (1:1 ratio with platform fee)
            uint256 profit = (trade.amount * absDiffBps) / 10000;
            uint256 fee = (profit * platformFee) / 10000;
            payout = trade.amount + profit - fee;
        } else {
            // Loss: user loses their trade amount
            payout = 0;
        }

        // Return payout to user balance
        if (payout > 0) {
            userBalances[trade.user] += payout;
        }

        // Record trade in NFT contract
        uint8 durationMinutes = uint8(trade.duration / 60);
        tradingNFT.recordTrade(
            trade.user,
            isWin,
            profitPercent / 100,  // Convert to percentage
            durationMinutes
        );

        emit TradeSettled(
            tradeId,
            trade.user,
            isWin,
            profitPercent / 100,
            finalPrice
        );
    }

    /**
     * @dev Get user's active trades
     */
    function getUserActiveTrades(address user) external view returns (bytes32[] memory) {
        bytes32[] memory allTrades = userTrades[user];
        uint256 activeCount = 0;
        
        // Count active trades
        for (uint256 i = 0; i < allTrades.length; i++) {
            if (trades[allTrades[i]].isActive) {
                activeCount++;
            }
        }
        
        // Build array of active trade IDs
        bytes32[] memory activeTrades = new bytes32[](activeCount);
        uint256 index = 0;
        
        for (uint256 i = 0; i < allTrades.length; i++) {
            if (trades[allTrades[i]].isActive) {
                activeTrades[index] = allTrades[i];
                index++;
            }
        }
        
        return activeTrades;
    }

    /**
     * @dev Get trade details
     */
    function getTrade(bytes32 tradeId) external view returns (Trade memory) {
        return trades[tradeId];
    }

    /**
     * @dev Check if trade is ready to settle
     */
    function canSettleTrade(bytes32 tradeId) external view returns (bool) {
        Trade memory trade = trades[tradeId];
        return trade.isActive && 
               !trade.isSettled && 
               block.timestamp >= trade.startTime + trade.duration;
    }

    /**
     * @dev Get user balance
     */
    function getBalance(address user) external view returns (uint256) {
        return userBalances[user];
    }

    /**
     * @dev Update trading parameters (owner only)
     */
    function updateParameters(
        uint256 _minTradeAmount,
        uint256 _maxTradeAmount,
        uint256 _platformFee
    ) external onlyOwner {
        require(_platformFee <= 1000, "Fee too high"); // Max 10%
        minTradeAmount = _minTradeAmount;
        maxTradeAmount = _maxTradeAmount;
        platformFee = _platformFee;
    }

    /**
     * @dev Emergency withdraw for owner
     */
    function emergencyWithdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        (bool success, ) = owner().call{value: balance}("");
        require(success, "Transfer failed");
    }

    receive() external payable {
        userBalances[msg.sender] += msg.value;
        emit Deposit(msg.sender, msg.value);
    }
}
