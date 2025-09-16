import { TonConnect } from '@tonconnect/sdk';

// Initialize TonConnect with proper configuration
export const tonConnect = new TonConnect({
  manifestUrl: window.location.origin + '/tonconnect-manifest.json',
  walletsListConfiguration: {
    includeWallets: [
      {
        name: 'Tonkeeper',
        universalLink: 'https://app.tonkeeper.com/ton-connect',
        bridgeUrl: 'https://bridge.tonapi.io/bridge',
        aboutUrl: 'https://tonkeeper.com',
        imageUrl: 'https://tonkeeper.com/assets/tonconnect-icon.png'
      },
      {
        name: 'Telegram Wallet',
        universalLink: 'https://t.me/wallet?attach=wallet',
        bridgeUrl: 'https://bridge.tonapi.io/bridge',
        aboutUrl: 'https://wallet.tg',
        imageUrl: 'https://wallet.tg/images/logo.png'
      }
    ]
  }
});

// Wallet connection function
export const connectWallet = async (walletType: 'tonkeeper' | 'telegram' = 'tonkeeper') => {
  try {
    console.log(`🔗 Connecting to ${walletType}...`);
    
    // Check if already connected
    if (tonConnect.wallet) {
      console.log('✅ Wallet already connected');
      return { 
        success: true, 
        wallet: tonConnect.wallet,
        address: tonConnect.wallet.account.address,
        walletType: walletType === 'telegram' ? 'Telegram Wallet' : 'TonKeeper'
      };
    }

    // Get available wallets
    const walletsList = await tonConnect.getWallets();
    console.log('Available wallets:', walletsList);
    
    // Find the requested wallet
    let targetWallet;
    
    if (walletType === 'telegram') {
      targetWallet = walletsList.find(wallet => 
        wallet.name.toLowerCase().includes('telegram') || 
        wallet.name.toLowerCase().includes('wallet')
      );
      
      // If not found, create Telegram Wallet config
      if (!targetWallet) {
        targetWallet = {
          name: 'Telegram Wallet',
          universalLink: 'https://t.me/wallet?attach=wallet',
          bridgeUrl: 'https://bridge.tonapi.io/bridge',
          aboutUrl: 'https://wallet.tg'
        };
      }
    } else {
      targetWallet = walletsList.find(wallet => 
        wallet.name.toLowerCase().includes('tonkeeper') ||
        wallet.name.toLowerCase().includes('keeper')
      );
      
      // If not found, create TonKeeper config
      if (!targetWallet) {
        targetWallet = {
          name: 'Tonkeeper',
          universalLink: 'https://app.tonkeeper.com/ton-connect',
          bridgeUrl: 'https://bridge.tonapi.io/bridge',
          aboutUrl: 'https://tonkeeper.com'
        };
      }
    }

    console.log('Connecting to wallet:', targetWallet.name);
    
    // Connect to the wallet
    await tonConnect.connect(targetWallet);
    
    // For mobile devices, try to open the app directly
    if (/Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
      const deepLink = walletType === 'telegram' 
        ? 'https://t.me/wallet?attach=wallet'
        : 'https://app.tonkeeper.com/ton-connect';
      
      console.log('Opening mobile app:', deepLink);
      window.open(deepLink, '_blank');
    }
    
    // Wait for connection with timeout
    let attempts = 0;
    const maxAttempts = 60; // Increased timeout for mobile
    
    while (!tonConnect.wallet && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 500));
      attempts++;
      if (attempts % 4 === 0) { // Log every 2 seconds
        console.log(`Waiting for connection... ${attempts/2}s/${maxAttempts/2}s`);
      }
    }
    
    if (!tonConnect.wallet) {
      throw new Error(`Connection timeout after ${maxAttempts/2} seconds. Please make sure ${walletType === 'telegram' ? 'Telegram Wallet' : 'TonKeeper'} is installed and try again.`);
    }
    
    console.log('✅ Wallet connected:', tonConnect.wallet.account.address);
    
    return { 
      success: true, 
      wallet: tonConnect.wallet,
      address: tonConnect.wallet.account.address,
      walletType: walletType === 'telegram' ? 'Telegram Wallet' : 'TonKeeper'
    };
  } catch (error) {
    console.error('❌ Wallet connection failed:', error);
    return { 
      success: false, 
      error: error.message || 'Failed to connect wallet'
    };
  }
};

// Disconnect wallet
export const disconnectWallet = async () => {
  try {
    await tonConnect.disconnect();
    console.log('✅ Wallet disconnected');
    return { success: true };
  } catch (error) {
    console.error('❌ Disconnection failed:', error);
    return { success: false, error: error.message };
  }
};

// Send USDT transaction (for withdrawals)
export const sendUSDTTransaction = async (amount: number, recipientAddress: string, memo?: string) => {
  try {
    if (!tonConnect.wallet) {
      throw new Error('Wallet not connected');
    }

    // USDT contract address on TON (jUSDT)
    const usdtContractAddress = 'EQBynBO23ywHy_CgarY9NK9FTz0yDsG82PtcbSTQgGoXwiuA';
    
    // Convert USDT amount to nanotons (USDT has 6 decimals)
    const usdtAmount = Math.floor(amount * 1000000);
    
    // Create transfer message
    const transferMessage = {
      address: usdtContractAddress,
      amount: '50000000', // 0.05 TON for gas
      payload: {
        type: 'jetton-transfer',
        queryId: Date.now(),
        amount: usdtAmount.toString(),
        destination: recipientAddress,
        responseDestination: tonConnect.wallet.account.address,
        customPayload: null,
        forwardTonAmount: '1',
        forwardPayload: memo ? btoa(memo) : null
      }
    };

    const transaction = {
      validUntil: Math.floor(Date.now() / 1000) + 600, // 10 minutes
      messages: [transferMessage]
    };

    console.log('💸 Sending USDT transaction:', transaction);
    const result = await tonConnect.sendTransaction(transaction);
    
    console.log('✅ USDT transaction sent:', result);
    return { 
      success: true, 
      result,
      transactionHash: result.boc
    };
  } catch (error) {
    console.error('❌ USDT transaction failed:', error);
    return { success: false, error: error.message };
  }
};

// Get wallet balance
export const getWalletBalance = async () => {
  try {
    if (!tonConnect.wallet) {
      return { success: false, error: 'Wallet not connected' };
    }

    // Get TON balance
    const response = await fetch(
      `https://toncenter.com/api/v2/getAddressBalance?address=${tonConnect.wallet.account.address}`
    );
    const data = await response.json();
    
    if (data.ok) {
      const tonBalance = parseInt(data.result) / 1000000000; // Convert from nanotons
      
      // Get USDT balance
      const usdtBalance = await getUSDTBalance(tonConnect.wallet.account.address);
      
      return { 
        success: true, 
        tonBalance,
        usdtBalance: usdtBalance.success ? usdtBalance.balance : 0
      };
    } else {
      throw new Error('Failed to fetch balance');
    }
  } catch (error) {
    console.error('❌ Balance fetch failed:', error);
    return { success: false, error: error.message };
  }
};

// Get USDT balance specifically
export const getUSDTBalance = async (address: string) => {
  try {
    const usdtContractAddress = 'EQBynBO23ywHy_CgarY9NK9FTz0yDsG82PtcbSTQgGoXwiuA';
    
    const response = await fetch(
      `https://toncenter.com/api/v2/runGetMethod?address=${usdtContractAddress}&method=get_wallet_data&stack=[["tvm.Slice","${address}"]]`
    );
    const data = await response.json();
    
    if (data.ok && data.result.stack.length > 0) {
      const balance = parseInt(data.result.stack[0][1], 16) / 1000000; // USDT has 6 decimals
      return { success: true, balance };
    } else {
      return { success: true, balance: 0 };
    }
  } catch (error) {
    console.error('❌ USDT balance fetch failed:', error);
    return { success: false, error: error.message, balance: 0 };
  }
};

// Check connection status
export const isWalletConnected = () => {
  return tonConnect.wallet !== null;
};

// Get wallet address
export const getWalletAddress = () => {
  return tonConnect.wallet?.account.address || null;
};

// Listen for connection changes
export const onWalletConnectionChange = (callback: (wallet: any) => void) => {
  return tonConnect.onStatusChange(callback);
};

// Initialize TonConnect on app start
export const initializeTonConnect = async () => {
  try {
    // Restore connection if exists
    await tonConnect.restoreConnection();
    console.log('TonConnect initialized');
    return { success: true };
  } catch (error) {
    console.error('TonConnect initialization failed:', error);
    return { success: false, error: error.message };
  }
};