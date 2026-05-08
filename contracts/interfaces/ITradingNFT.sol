// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface ITradingNFT {
    function recordTrade(
        address user,
        bool isWin,
        int256 profitPercent,
        uint8 timerMinutes
    ) external;
}
