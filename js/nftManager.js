export class NFTManager {
    constructor(web3Manager) {
        this.web3Manager = web3Manager;
        this.loadedNFTs = {
            avatar: [],
            wearable: [],
            furniture: [],
            art: []
        };
        this.equippedItems = {
            avatar: null,
            wearables: [],
            furniture: [],
            displayedArt: []
        };
    }

    async loadAllNFTs() {
        if (!this.web3Manager.isConnected) {
            // Load mock NFTs for demo
            this.loadedNFTs.avatar = this.web3Manager.getMockNFTs('avatar');
            this.loadedNFTs.wearable = this.web3Manager.getMockNFTs('wearable');
            this.loadedNFTs.furniture = this.web3Manager.getMockNFTs('furniture');
            this.loadedNFTs.art = this.web3Manager.getMockNFTs('art');
            return this.loadedNFTs;
        }

        try {
            this.loadedNFTs.avatar = await this.web3Manager.getOwnedNFTs('avatar');
            this.loadedNFTs.wearable = await this.web3Manager.getOwnedNFTs('wearable');
            this.loadedNFTs.furniture = await this.web3Manager.getOwnedNFTs('furniture');
            this.loadedNFTs.art = await this.web3Manager.getOwnedNFTs('art');
            return this.loadedNFTs;
        } catch (error) {
            console.error('Failed to load NFTs:', error);
            return this.loadedNFTs;
        }
    }

    getNFTsByType(type) {
        return this.loadedNFTs[type] || [];
    }

    getEquippedItems() {
        return this.equippedItems;
    }

    equipAvatar(avatarNFT) {
        this.equippedItems.avatar = avatarNFT;
        window.dispatchEvent(new CustomEvent('avatarEquipped', {
            detail: { avatar: avatarNFT }
        }));
        return true;
    }

    equipWearable(wearableNFT) {
        // Check if same type is already equipped
        const existingIndex = this.equippedItems.wearables.findIndex(
            w => w.type === wearableNFT.type
        );
        
        if (existingIndex !== -1) {
            this.equippedItems.wearables[existingIndex] = wearableNFT;
        } else {
            this.equippedItems.wearables.push(wearableNFT);
        }

        window.dispatchEvent(new CustomEvent('wearableEquipped', {
            detail: { wearable: wearableNFT }
        }));
        return true;
    }

    unequipWearable(wearableType) {
        const index = this.equippedItems.wearables.findIndex(
            w => w.type === wearableType
        );
        
        if (index !== -1) {
            const removed = this.equippedItems.wearables.splice(index, 1)[0];
            window.dispatchEvent(new CustomEvent('wearableUnequipped', {
                detail: { wearable: removed }
            }));
            return true;
        }
        return false;
    }

    placeFurniture(furnitureNFT, position) {
        const placedFurniture = {
            ...furnitureNFT,
            position: position
        };
        
        this.equippedItems.furniture.push(placedFurniture);
        
        window.dispatchEvent(new CustomEvent('furniturePlaced', {
            detail: { furniture: placedFurniture }
        }));
        return true;
    }

    removeFurniture(furnitureId) {
        const index = this.equippedItems.furniture.findIndex(
            f => f.id === furnitureId
        );
        
        if (index !== -1) {
            const removed = this.equippedItems.furniture.splice(index, 1)[0];
            window.dispatchEvent(new CustomEvent('furnitureRemoved', {
                detail: { furniture: removed }
            }));
            return true;
        }
        return false;
    }

    displayArt(artNFT, frameIndex) {
        const displayedArt = {
            ...artNFT,
            frameIndex: frameIndex
        };
        
        // Remove any art already in this frame
        this.equippedItems.displayedArt = this.equippedItems.displayedArt.filter(
            a => a.frameIndex !== frameIndex
        );
        
        this.equippedItems.displayedArt.push(displayedArt);
        
        window.dispatchEvent(new CustomEvent('artDisplayed', {
            detail: { art: displayedArt }
        }));
        return true;
    }

    removeArt(frameIndex) {
        const index = this.equippedItems.displayedArt.findIndex(
            a => a.frameIndex === frameIndex
        );
        
        if (index !== -1) {
            const removed = this.equippedItems.displayedArt.splice(index, 1)[0];
            window.dispatchEvent(new CustomEvent('artRemoved', {
                detail: { art: removed }
            }));
            return true;
        }
        return false;
    }

    async mintNewNFT(type, metadata) {
        try {
            const result = await this.web3Manager.mintNFT(type, metadata);
            
            if (result.success) {
                // Add to local collection
                const newNFT = {
                    id: result.tokenId,
                    ...metadata,
                    transactionHash: result.transactionHash
                };
                
                this.loadedNFTs[type].push(newNFT);
                
                window.dispatchEvent(new CustomEvent('nftMinted', {
                    detail: { nft: newNFT, type: type }
                }));
                
                return newNFT;
            }
            
            throw new Error('Minting failed');
        } catch (error) {
            console.error('Failed to mint NFT:', error);
            throw error;
        }
    }

    // Generate metadata for different NFT types
    generateAvatarMetadata(config) {
        return {
            name: config.name || 'Custom Avatar',
            description: config.description || 'A unique avatar for the Metaverse',
            image: this.generateAvatarPreview(config),
            attributes: [
                { trait_type: 'Skin Color', value: config.skinColor },
                { trait_type: 'Hair Color', value: config.hairColor },
                { trait_type: 'Hair Style', value: config.hairStyle },
                { trait_type: 'Outfit Color', value: config.outfitColor },
                { trait_type: 'Generation', value: 'Genesis' }
            ],
            config: config
        };
    }

    generateWearableMetadata(config) {
        return {
            name: config.name || 'Custom Wearable',
            description: config.description || 'A unique wearable item',
            image: this.generateWearablePreview(config),
            type: config.type,
            attributes: [
                { trait_type: 'Type', value: config.type },
                { trait_type: 'Color', value: config.color },
                { trait_type: 'Rarity', value: config.rarity || 'Common' }
            ]
        };
    }

    generateFurnitureMetadata(config) {
        return {
            name: config.name || 'Custom Furniture',
            description: config.description || 'A unique piece of furniture',
            image: this.generateFurniturePreview(config),
            attributes: [
                { trait_type: 'Type', value: config.furnitureType },
                { trait_type: 'Style', value: config.style || 'Modern' },
                { trait_type: 'Size', value: config.size || 'Medium' }
            ]
        };
    }

    generateArtMetadata(config) {
        return {
            name: config.name || 'Digital Art',
            description: config.description || 'A unique piece of digital art',
            image: config.imageData,
            attributes: [
                { trait_type: 'Style', value: config.style || 'Abstract' },
                { trait_type: 'Artist', value: config.artist || 'Anonymous' },
                { trait_type: 'Edition', value: '1 of 1' }
            ]
        };
    }

    // Preview generators (SVG-based for simplicity)
    generateAvatarPreview(config) {
        const skinColor = this.colorToHex(config.skinColor);
        const hairColor = this.colorToHex(config.hairColor);
        const outfitColor = this.colorToHex(config.outfitColor);
        
        return `data:image/svg+xml,${encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
                <circle cx="50" cy="30" r="20" fill="${skinColor}"/>
                <ellipse cx="50" cy="15" rx="18" ry="10" fill="${hairColor}"/>
                <rect x="35" y="50" width="30" height="35" rx="5" fill="${outfitColor}"/>
                <circle cx="43" cy="27" r="3" fill="#333"/>
                <circle cx="57" cy="27" r="3" fill="#333"/>
                <path d="M45 35 Q50 40 55 35" stroke="#cc6666" fill="none" stroke-width="2"/>
            </svg>
        `)}`;
    }

    generateWearablePreview(config) {
        const color = this.colorToHex(config.color);
        
        const templates = {
            hat: `<rect x="20" y="50" width="60" height="20" fill="${color}"/><rect x="30" y="30" width="40" height="25" fill="${color}"/>`,
            glasses: `<rect x="15" y="40" width="25" height="20" rx="5" fill="${color}"/><rect x="60" y="40" width="25" height="20" rx="5" fill="${color}"/><rect x="40" y="47" width="20" height="6" fill="${color}"/>`,
            backpack: `<rect x="30" y="20" width="40" height="60" rx="5" fill="${color}"/><rect x="35" y="25" width="30" height="20" fill="#ffffff33"/>`,
            pet: `<circle cx="50" cy="50" r="25" fill="${color}"/><circle cx="40" cy="45" r="5" fill="white"/><circle cx="60" cy="45" r="5" fill="white"/>`
        };
        
        return `data:image/svg+xml,${encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
                <rect fill="#1a1a2e" width="100" height="100"/>
                ${templates[config.type] || templates.hat}
            </svg>
        `)}`;
    }

    generateFurniturePreview(config) {
        const color = this.colorToHex(config.color);
        
        return `data:image/svg+xml,${encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
                <rect fill="#1a1a2e" width="100" height="100"/>
                <rect x="20" y="30" width="60" height="50" rx="5" fill="${color}"/>
                <rect x="25" y="80" width="10" height="15" fill="#333"/>
                <rect x="65" y="80" width="10" height="15" fill="#333"/>
            </svg>
        `)}`;
    }

    colorToHex(color) {
        if (typeof color === 'string') return color;
        return '#' + color.toString(16).padStart(6, '0');
    }

    // Save/Load room state
    saveRoomState() {
        const state = {
            equippedItems: this.equippedItems,
            timestamp: Date.now()
        };
        
        localStorage.setItem('metaverse_room_state', JSON.stringify(state));
        return state;
    }

    loadRoomState() {
        const stateStr = localStorage.getItem('metaverse_room_state');
        if (stateStr) {
            try {
                const state = JSON.parse(stateStr);
                this.equippedItems = state.equippedItems;
                return state;
            } catch (e) {
                console.error('Failed to load room state:', e);
            }
        }
        return null;
    }

    // Export room as shareable data
    exportRoom() {
        return {
            version: '1.0',
            owner: this.web3Manager.account,
            equippedItems: this.equippedItems,
            nftIds: {
                avatar: this.equippedItems.avatar?.id,
                wearables: this.equippedItems.wearables.map(w => w.id),
                furniture: this.equippedItems.furniture.map(f => f.id),
                art: this.equippedItems.displayedArt.map(a => a.id)
            }
        };
    }
}
