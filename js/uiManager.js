export class UIManager {
    constructor(app) {
        this.app = app;
        this.elements = {};
        
        this.init();
    }

    init() {
        this.cacheElements();
        this.setupEventListeners();
        this.setupCustomizationOptions();
        this.loadNFTInventory();
    }

    cacheElements() {
        this.elements = {
            // Wallet
            connectWalletBtn: document.getElementById('connect-wallet'),
            walletInfo: document.getElementById('wallet-info'),
            walletAddress: document.getElementById('wallet-address'),
            walletBalance: document.getElementById('wallet-balance'),
            
            // Panels
            sidePanel: document.getElementById('side-panel'),
            avatarPanel: document.getElementById('avatar-panel'),
            togglePanelBtn: document.getElementById('toggle-panel'),
            closeAvatarPanelBtn: document.getElementById('close-avatar-panel'),
            
            // NFT Inventory
            avatarNfts: document.getElementById('avatar-nfts'),
            wearableNfts: document.getElementById('wearable-nfts'),
            furnitureNfts: document.getElementById('furniture-nfts'),
            artNfts: document.getElementById('art-nfts'),
            
            // Avatar customization
            skinColors: document.getElementById('skin-colors'),
            hairStyles: document.getElementById('hair-styles'),
            outfits: document.getElementById('outfits'),
            saveAvatarBtn: document.getElementById('save-avatar'),
            
            // Controls
            btnCustomize: document.getElementById('btn-customize'),
            btnInventory: document.getElementById('btn-inventory'),
            btnVR: document.getElementById('btn-vr'),
            btnFullscreen: document.getElementById('btn-fullscreen'),
            
            // Mint Modal
            mintNftBtn: document.getElementById('mint-nft'),
            mintModal: document.getElementById('mint-modal'),
            closeMintModalBtn: document.getElementById('close-mint-modal'),
            nftType: document.getElementById('nft-type'),
            nftName: document.getElementById('nft-name'),
            nftDescription: document.getElementById('nft-description'),
            confirmMintBtn: document.getElementById('confirm-mint'),
            
            // Notification
            notification: document.getElementById('notification'),
            notificationText: document.getElementById('notification-text')
        };
    }

    setupEventListeners() {
        // Wallet connection
        this.elements.connectWalletBtn?.addEventListener('click', () => this.connectWallet());
        
        // Panel toggles
        this.elements.togglePanelBtn?.addEventListener('click', () => this.toggleSidePanel());
        this.elements.closeAvatarPanelBtn?.addEventListener('click', () => this.closeAvatarPanel());
        
        // Bottom controls
        this.elements.btnCustomize?.addEventListener('click', () => this.openAvatarPanel());
        this.elements.btnInventory?.addEventListener('click', () => this.toggleSidePanel());
        this.elements.btnVR?.addEventListener('click', () => this.enterVR());
        this.elements.btnFullscreen?.addEventListener('click', () => this.toggleFullscreen());
        
        // Mint modal
        this.elements.mintNftBtn?.addEventListener('click', () => this.openMintModal());
        this.elements.closeMintModalBtn?.addEventListener('click', () => this.closeMintModal());
        this.elements.confirmMintBtn?.addEventListener('click', () => this.mintNFT());
        
        // Save avatar
        this.elements.saveAvatarBtn?.addEventListener('click', () => this.saveAvatarAsNFT());
        
        // Web3 events
        window.addEventListener('walletChanged', (e) => this.updateWalletUI(e.detail));
        window.addEventListener('walletDisconnected', () => this.onWalletDisconnected());
        window.addEventListener('nftMinted', (e) => this.onNFTMinted(e.detail));
        
        // Close modal on outside click
        this.elements.mintModal?.addEventListener('click', (e) => {
            if (e.target === this.elements.mintModal) {
                this.closeMintModal();
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeMintModal();
                this.closeAvatarPanel();
                if (document.pointerLockElement) {
                    document.exitPointerLock();
                }
            }
            if (e.key === 'i' || e.key === 'I') {
                this.toggleSidePanel();
            }
            if (e.key === 'c' || e.key === 'C') {
                this.toggleAvatarPanel();
            }
        });
    }

    setupCustomizationOptions() {
        // Skin colors
        const skinColors = [
            { color: '#f5d0c5', name: 'Light' },
            { color: '#e0ac69', name: 'Tan' },
            { color: '#c68642', name: 'Brown' },
            { color: '#8d5524', name: 'Dark Brown' },
            { color: '#ffdbac', name: 'Peach' },
            { color: '#f1c27d', name: 'Golden' }
        ];
        
        skinColors.forEach(skin => {
            const btn = document.createElement('button');
            btn.className = 'color-btn';
            btn.style.backgroundColor = skin.color;
            btn.title = skin.name;
            btn.addEventListener('click', () => {
                this.setAvatarSkinColor(skin.color);
                this.selectOption(btn, 'skin-colors');
            });
            this.elements.skinColors?.appendChild(btn);
        });
        
        // Hair styles
        const hairStyles = [
            { style: 'default', name: 'Short', icon: '💇' },
            { style: 'spiky', name: 'Spiky', icon: '🦔' },
            { style: 'long', name: 'Long', icon: '💇‍♀️' }
        ];
        
        hairStyles.forEach(hair => {
            const btn = document.createElement('button');
            btn.className = 'style-btn';
            btn.innerHTML = `<span>${hair.icon}</span><span>${hair.name}</span>`;
            btn.addEventListener('click', () => {
                this.setAvatarHairStyle(hair.style);
                this.selectOption(btn, 'hair-styles');
            });
            this.elements.hairStyles?.appendChild(btn);
        });
        
        // Outfit colors
        const outfitColors = [
            { color: '#4a90d9', name: 'Blue' },
            { color: '#e74c3c', name: 'Red' },
            { color: '#2ecc71', name: 'Green' },
            { color: '#9b59b6', name: 'Purple' },
            { color: '#f39c12', name: 'Orange' },
            { color: '#1abc9c', name: 'Teal' },
            { color: '#333333', name: 'Black' },
            { color: '#ecf0f1', name: 'White' }
        ];
        
        outfitColors.forEach(outfit => {
            const btn = document.createElement('button');
            btn.className = 'color-btn';
            btn.style.backgroundColor = outfit.color;
            btn.title = outfit.name;
            btn.addEventListener('click', () => {
                this.setAvatarOutfitColor(outfit.color);
                this.selectOption(btn, 'outfits');
            });
            this.elements.outfits?.appendChild(btn);
        });
    }

    selectOption(selectedBtn, containerId) {
        const container = document.getElementById(containerId);
        container?.querySelectorAll('button').forEach(btn => {
            btn.classList.remove('selected');
        });
        selectedBtn.classList.add('selected');
    }

    async loadNFTInventory() {
        await this.app.nftManager.loadAllNFTs();
        this.renderNFTInventory();
    }

    renderNFTInventory() {
        const nfts = this.app.nftManager.loadedNFTs;
        
        // Render avatars
        this.renderNFTGrid(this.elements.avatarNfts, nfts.avatar, 'avatar');
        
        // Render wearables
        this.renderNFTGrid(this.elements.wearableNfts, nfts.wearable, 'wearable');
        
        // Render furniture
        this.renderNFTGrid(this.elements.furnitureNfts, nfts.furniture, 'furniture');
        
        // Render art
        this.renderNFTGrid(this.elements.artNfts, nfts.art, 'art');
    }

    renderNFTGrid(container, nfts, type) {
        if (!container) return;
        
        container.innerHTML = '';
        
        if (nfts.length === 0) {
            container.innerHTML = '<p class="no-nfts">No NFTs found</p>';
            return;
        }
        
        nfts.forEach(nft => {
            const card = document.createElement('div');
            card.className = 'nft-card';
            card.innerHTML = `
                <div class="nft-image">
                    <img src="${nft.image}" alt="${nft.name}" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%232d2d44%22 width=%22100%22 height=%22100%22/><text x=%2250%22 y=%2255%22 text-anchor=%22middle%22 fill=%22%23666%22>?</text></svg>'">
                </div>
                <div class="nft-info">
                    <span class="nft-name">${nft.name}</span>
                    <span class="nft-id">#${nft.id}</span>
                </div>
            `;
            
            card.addEventListener('click', () => this.onNFTClick(nft, type));
            container.appendChild(card);
        });
    }

    onNFTClick(nft, type) {
        switch (type) {
            case 'avatar':
                this.app.nftManager.equipAvatar(nft);
                if (nft.attributes) {
                    this.applyAvatarAttributes(nft.attributes);
                }
                this.showNotification(`Equipped avatar: ${nft.name}`);
                break;
                
            case 'wearable':
                this.app.nftManager.equipWearable(nft);
                if (this.app.avatar && nft.type) {
                    this.app.avatar.equipNFT(nft.type, nft.attributes || {});
                }
                this.showNotification(`Equipped wearable: ${nft.name}`);
                break;
                
            case 'furniture':
                // In a full implementation, this would enter placement mode
                this.showNotification(`Click in the room to place ${nft.name}`);
                break;
                
            case 'art':
                // In a full implementation, this would let you select a frame
                this.showNotification(`Select a frame to display ${nft.name}`);
                break;
        }
    }

    applyAvatarAttributes(attributes) {
        if (!this.app.avatar) return;
        
        if (attributes.skinColor) {
            this.app.avatar.setSkinColor(attributes.skinColor);
        }
        if (attributes.hairStyle) {
            this.app.avatar.setHairStyle(attributes.hairStyle);
        }
        if (attributes.outfitColor) {
            this.app.avatar.setOutfitColor(attributes.outfitColor);
        }
    }

    async connectWallet() {
        try {
            this.elements.connectWalletBtn.disabled = true;
            this.elements.connectWalletBtn.textContent = 'Connecting...';
            
            const result = await this.app.web3Manager.connect();
            
            this.updateWalletUI({
                address: result.address
            });
            
            // Reload NFT inventory
            await this.loadNFTInventory();
            
            this.showNotification('Wallet connected successfully!');
            
        } catch (error) {
            this.showNotification(error.message, 'error');
            this.elements.connectWalletBtn.disabled = false;
            this.elements.connectWalletBtn.innerHTML = '<span class="wallet-icon">👛</span>Connect Wallet';
        }
    }

    async updateWalletUI(data) {
        const balance = await this.app.web3Manager.getBalance();
        
        this.elements.connectWalletBtn.classList.add('hidden');
        this.elements.walletInfo.classList.remove('hidden');
        
        this.elements.walletAddress.textContent = this.app.web3Manager.formatAddress(data.address);
        this.elements.walletBalance.textContent = `${parseFloat(balance).toFixed(4)} ETH`;
    }

    onWalletDisconnected() {
        this.elements.connectWalletBtn.classList.remove('hidden');
        this.elements.walletInfo.classList.add('hidden');
        this.elements.connectWalletBtn.disabled = false;
        this.elements.connectWalletBtn.innerHTML = '<span class="wallet-icon">👛</span>Connect Wallet';
        
        this.showNotification('Wallet disconnected');
    }

    toggleSidePanel() {
        this.elements.sidePanel.classList.toggle('collapsed');
        const btn = this.elements.togglePanelBtn;
        btn.textContent = this.elements.sidePanel.classList.contains('collapsed') ? '▶' : '◀';
    }

    openAvatarPanel() {
        this.elements.avatarPanel.classList.remove('hidden');
    }

    closeAvatarPanel() {
        this.elements.avatarPanel.classList.add('hidden');
    }

    toggleAvatarPanel() {
        this.elements.avatarPanel.classList.toggle('hidden');
    }

    setAvatarSkinColor(color) {
        if (this.app.avatar) {
            const colorInt = parseInt(color.replace('#', ''), 16);
            this.app.avatar.setSkinColor(colorInt);
        }
    }

    setAvatarHairStyle(style) {
        if (this.app.avatar) {
            this.app.avatar.setHairStyle(style);
        }
    }

    setAvatarOutfitColor(color) {
        if (this.app.avatar) {
            const colorInt = parseInt(color.replace('#', ''), 16);
            this.app.avatar.setOutfitColor(colorInt);
        }
    }

    async saveAvatarAsNFT() {
        if (!this.app.avatar) return;
        
        const config = this.app.avatar.config;
        const metadata = this.app.nftManager.generateAvatarMetadata({
            ...config,
            name: `Custom Avatar #${Date.now()}`,
            description: 'A unique custom avatar'
        });
        
        try {
            this.showNotification('Minting avatar NFT...');
            const nft = await this.app.nftManager.mintNewNFT('avatar', metadata);
            this.showNotification(`Avatar NFT minted! Token ID: ${nft.id}`);
            this.renderNFTInventory();
        } catch (error) {
            this.showNotification('Failed to mint avatar NFT', 'error');
        }
    }

    enterVR() {
        const vrButton = document.getElementById('vr-button');
        if (vrButton) {
            vrButton.click();
        } else {
            this.showNotification('VR not available', 'error');
        }
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }

    openMintModal() {
        this.elements.mintModal.classList.remove('hidden');
    }

    closeMintModal() {
        this.elements.mintModal.classList.add('hidden');
    }

    async mintNFT() {
        const type = this.elements.nftType.value;
        const name = this.elements.nftName.value || `New ${type} NFT`;
        const description = this.elements.nftDescription.value || `A unique ${type} NFT`;
        
        let metadata;
        
        switch (type) {
            case 'avatar':
                metadata = this.app.nftManager.generateAvatarMetadata({
                    name,
                    description,
                    skinColor: 0xf5d0c5,
                    hairColor: 0x3d2314,
                    hairStyle: 'default',
                    outfitColor: 0x4a90d9
                });
                break;
            case 'wearable':
                metadata = this.app.nftManager.generateWearableMetadata({
                    name,
                    description,
                    type: 'hat',
                    color: 0xffd700
                });
                break;
            case 'furniture':
                metadata = this.app.nftManager.generateFurnitureMetadata({
                    name,
                    description,
                    furnitureType: 'chair',
                    color: 0x4a90d9
                });
                break;
            case 'art':
                metadata = this.app.nftManager.generateArtMetadata({
                    name,
                    description,
                    imageData: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23ff6b6b" width="100" height="100"/></svg>',
                    style: 'Abstract'
                });
                break;
        }
        
        try {
            this.elements.confirmMintBtn.disabled = true;
            this.elements.confirmMintBtn.textContent = 'Minting...';
            
            const nft = await this.app.nftManager.mintNewNFT(type, metadata);
            
            this.closeMintModal();
            this.showNotification(`NFT minted successfully! Token ID: ${nft.id}`);
            this.renderNFTInventory();
            
        } catch (error) {
            this.showNotification('Failed to mint NFT', 'error');
        } finally {
            this.elements.confirmMintBtn.disabled = false;
            this.elements.confirmMintBtn.textContent = '🚀 Mint NFT (0.01 ETH)';
        }
    }

    onNFTMinted(detail) {
        this.renderNFTInventory();
    }

    showNotification(message, type = 'success') {
        this.elements.notification.classList.remove('hidden', 'error', 'success');
        this.elements.notification.classList.add(type);
        this.elements.notificationText.textContent = message;
        
        setTimeout(() => {
            this.elements.notification.classList.add('hidden');
        }, 3000);
    }
}
