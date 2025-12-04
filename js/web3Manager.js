export class Web3Manager {
    constructor() {
        this.provider = null;
        this.signer = null;
        this.account = null;
        this.chainId = null;
        this.isConnected = false;
        this.contracts = {};
        
        // Contract addresses (would be deployed contracts)
        this.contractAddresses = {
            avatar: '0x0000000000000000000000000000000000000000',
            wearable: '0x0000000000000000000000000000000000000000',
            furniture: '0x0000000000000000000000000000000000000000',
            art: '0x0000000000000000000000000000000000000000'
        };
        
        // Check if wallet is already connected
        this.checkConnection();
    }

    async checkConnection() {
        if (typeof window.ethereum !== 'undefined') {
            const accounts = await window.ethereum.request({ 
                method: 'eth_accounts' 
            });
            if (accounts.length > 0) {
                await this.connect();
            }
        }
    }

    async connect() {
        if (typeof window.ethereum === 'undefined') {
            throw new Error('MetaMask is not installed. Please install MetaMask to use Web3 features.');
        }

        try {
            // Request account access
            const accounts = await window.ethereum.request({
                method: 'eth_requestAccounts'
            });

            this.account = accounts[0];
            this.chainId = await window.ethereum.request({ 
                method: 'eth_chainId' 
            });

            // Import ethers dynamically
            const { ethers } = await import('ethers');
            
            // Create provider and signer
            this.provider = new ethers.BrowserProvider(window.ethereum);
            this.signer = await this.provider.getSigner();
            
            this.isConnected = true;

            // Setup event listeners
            this.setupEventListeners();

            // Initialize contracts
            await this.initializeContracts();

            return {
                address: this.account,
                chainId: this.chainId
            };

        } catch (error) {
            console.error('Failed to connect wallet:', error);
            throw error;
        }
    }

    setupEventListeners() {
        if (typeof window.ethereum !== 'undefined') {
            window.ethereum.on('accountsChanged', (accounts) => {
                if (accounts.length === 0) {
                    this.disconnect();
                } else {
                    this.account = accounts[0];
                    window.dispatchEvent(new CustomEvent('walletChanged', {
                        detail: { address: this.account }
                    }));
                }
            });

            window.ethereum.on('chainChanged', (chainId) => {
                this.chainId = chainId;
                window.dispatchEvent(new CustomEvent('chainChanged', {
                    detail: { chainId }
                }));
            });

            window.ethereum.on('disconnect', () => {
                this.disconnect();
            });
        }
    }

    disconnect() {
        this.provider = null;
        this.signer = null;
        this.account = null;
        this.isConnected = false;
        
        window.dispatchEvent(new CustomEvent('walletDisconnected'));
    }

    async initializeContracts() {
        // NFT Contract ABI (simplified ERC-721)
        const nftABI = [
            'function balanceOf(address owner) view returns (uint256)',
            'function tokenOfOwnerByIndex(address owner, uint256 index) view returns (uint256)',
            'function tokenURI(uint256 tokenId) view returns (string)',
            'function ownerOf(uint256 tokenId) view returns (address)',
            'function mint(address to, string memory tokenURI) returns (uint256)',
            'function transferFrom(address from, address to, uint256 tokenId)',
            'event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)'
        ];

        const { ethers } = await import('ethers');

        // Initialize contract instances
        for (const [name, address] of Object.entries(this.contractAddresses)) {
            if (address !== '0x0000000000000000000000000000000000000000') {
                this.contracts[name] = new ethers.Contract(address, nftABI, this.signer);
            }
        }
    }

    async getBalance() {
        if (!this.provider || !this.account) return '0';
        
        const balance = await this.provider.getBalance(this.account);
        const { ethers } = await import('ethers');
        return ethers.formatEther(balance);
    }

    async getOwnedNFTs(contractType) {
        // For demo purposes, return mock NFTs
        // In production, this would query the actual blockchain
        return this.getMockNFTs(contractType);
    }

    getMockNFTs(type) {
        const mockNFTs = {
            avatar: [
                {
                    id: 1,
                    name: 'Cyber Avatar #1',
                    description: 'A futuristic avatar with neon accents',
                    image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="%2300ffff"/></svg>',
                    attributes: { skinColor: 0xf5d0c5, hairStyle: 'spiky', outfitColor: 0x00ffff }
                },
                {
                    id: 2,
                    name: 'Classic Avatar #2',
                    description: 'A classic style avatar',
                    image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="%23ff6b6b"/></svg>',
                    attributes: { skinColor: 0xe0ac69, hairStyle: 'default', outfitColor: 0xff6b6b }
                }
            ],
            wearable: [
                {
                    id: 101,
                    name: 'Golden Hat',
                    description: 'A shiny golden hat',
                    image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="20" y="40" width="60" height="30" fill="%23ffd700"/></svg>',
                    type: 'hat',
                    attributes: { color: 0xffd700 }
                },
                {
                    id: 102,
                    name: 'Cyber Glasses',
                    description: 'Futuristic AR glasses',
                    image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="10" y="40" width="30" height="20" fill="%2300ffff"/><rect x="60" y="40" width="30" height="20" fill="%2300ffff"/></svg>',
                    type: 'glasses',
                    attributes: { color: 0x00ffff }
                },
                {
                    id: 103,
                    name: 'Adventure Backpack',
                    description: 'A sturdy backpack for virtual adventures',
                    image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="25" y="20" width="50" height="60" fill="%238b4513"/></svg>',
                    type: 'backpack',
                    attributes: { color: 0x8b4513 }
                }
            ],
            furniture: [
                {
                    id: 201,
                    name: 'Neon Lamp',
                    description: 'A cyberpunk-style neon lamp',
                    image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="40" y="10" width="20" height="80" fill="%23ff00ff"/></svg>',
                    attributes: { type: 'lamp', color: 0xff00ff }
                },
                {
                    id: 202,
                    name: 'Hover Chair',
                    description: 'A floating chair from the future',
                    image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="20" y="30" width="60" height="40" fill="%234a90d9"/></svg>',
                    attributes: { type: 'chair', color: 0x4a90d9 }
                }
            ],
            art: [
                {
                    id: 301,
                    name: 'Digital Sunset',
                    description: 'A beautiful digital sunset painting',
                    image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23ff6b6b" width="100" height="50"/><rect y="50" fill="%234ecdc4" width="100" height="50"/></svg>',
                    attributes: { style: 'digital', colors: ['#ff6b6b', '#4ecdc4'] }
                },
                {
                    id: 302,
                    name: 'Pixel Art Collection #1',
                    description: 'Retro pixel art',
                    image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23333" width="100" height="100"/><rect x="20" y="20" width="20" height="20" fill="%23ff0"/><rect x="60" y="60" width="20" height="20" fill="%230ff"/></svg>',
                    attributes: { style: 'pixel', resolution: '8x8' }
                }
            ]
        };

        return mockNFTs[type] || [];
    }

    async mintNFT(type, metadata) {
        // In production, this would:
        // 1. Upload metadata to IPFS
        // 2. Call the mint function on the smart contract
        // 3. Return the transaction receipt

        // For demo, simulate minting
        return new Promise((resolve) => {
            setTimeout(() => {
                const tokenId = Math.floor(Math.random() * 10000);
                resolve({
                    success: true,
                    tokenId,
                    transactionHash: '0x' + Math.random().toString(16).substr(2, 64),
                    metadata
                });
            }, 2000);
        });
    }

    async transferNFT(contractType, tokenId, toAddress) {
        if (!this.contracts[contractType]) {
            throw new Error('Contract not initialized');
        }

        const tx = await this.contracts[contractType].transferFrom(
            this.account,
            toAddress,
            tokenId
        );

        return await tx.wait();
    }

    formatAddress(address) {
        if (!address) return '';
        return `${address.slice(0, 6)}...${address.slice(-4)}`;
    }

    getNetworkName(chainId) {
        const networks = {
            '0x1': 'Ethereum Mainnet',
            '0x5': 'Goerli Testnet',
            '0xaa36a7': 'Sepolia Testnet',
            '0x89': 'Polygon Mainnet',
            '0x13881': 'Polygon Mumbai',
            '0xa86a': 'Avalanche C-Chain',
            '0x38': 'BNB Smart Chain',
            '0xa4b1': 'Arbitrum One',
            '0xa': 'Optimism'
        };
        return networks[chainId] || `Unknown (${chainId})`;
    }

    async switchNetwork(chainId) {
        try {
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId }]
            });
        } catch (error) {
            // Network not added, try to add it
            if (error.code === 4902) {
                throw new Error('Please add this network to your wallet first');
            }
            throw error;
        }
    }

    // Sign a message (for authentication)
    async signMessage(message) {
        if (!this.signer) {
            throw new Error('Wallet not connected');
        }
        return await this.signer.signMessage(message);
    }

    // Verify ownership of an NFT
    async verifyNFTOwnership(contractType, tokenId) {
        if (!this.contracts[contractType]) {
            return false;
        }

        try {
            const owner = await this.contracts[contractType].ownerOf(tokenId);
            return owner.toLowerCase() === this.account.toLowerCase();
        } catch {
            return false;
        }
    }
}
