# 🌐 Metaverse Mini Room

A mini metaverse experience built with WebXR and Web3 technologies. Create your avatar, collect NFT assets, and explore a 3D virtual room!

![Metaverse Mini Room](https://via.placeholder.com/800x400/1a1a2e/00ffff?text=Metaverse+Mini+Room)

## ✨ Features

### 🎮 3D Experience
- **Immersive 3D Room**: Explore a cyberpunk-styled virtual room with neon lights, furniture, and decorations
- **Smooth Navigation**: Use WASD/Arrow keys to move, mouse to look around
- **VR Support**: Enter VR mode with compatible headsets via WebXR

### 🎭 Avatar System
- **Customizable Avatar**: Change skin color, hair style, and outfit colors
- **Real-time Preview**: See your changes instantly in 3D
- **NFT Wearables**: Equip hats, glasses, backpacks, and pets

### 🖼️ NFT Integration
- **Avatar NFTs**: Save your custom avatar as an NFT
- **Wearable NFTs**: Collect and equip unique accessories
- **Furniture NFTs**: Place furniture items in your room
- **Art NFTs**: Display digital art on gallery walls

### 👛 Web3 Features
- **MetaMask Integration**: Connect your wallet to access Web3 features
- **Multi-chain Support**: Compatible with Ethereum, Polygon, and other EVM chains
- **NFT Minting**: Create new NFTs directly from the app

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- MetaMask browser extension (for Web3 features)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/metaverse-mini-room.git

# Navigate to project directory
cd metaverse-mini-room

# Install dependencies
npm install

# Start development server
npm run dev
```

### Build for Production

```bash
npm run build
npm run preview
```

## 🎮 Controls

| Action | Desktop | VR |
|--------|---------|-----|
| Move Forward | W / ↑ | Left Joystick |
| Move Backward | S / ↓ | Left Joystick |
| Strafe Left | A / ← | Left Joystick |
| Strafe Right | D / → | Left Joystick |
| Look Around | Mouse (click to lock) | Head Movement |
| Open Inventory | I | - |
| Customize Avatar | C | - |
| Exit Pointer Lock | Escape | - |

## 📁 Project Structure

```
metaverse-mini-room/
├── index.html          # Main HTML entry point
├── styles.css          # UI styling
├── package.json        # Dependencies and scripts
├── js/
│   ├── main.js         # Application entry point
│   ├── room.js         # 3D room environment
│   ├── avatar.js       # Avatar system
│   ├── web3Manager.js  # Web3/wallet integration
│   ├── nftManager.js   # NFT management
│   └── uiManager.js    # UI controls and panels
└── README.md           # This file
```

## 🛠️ Technologies Used

- **[Three.js](https://threejs.org/)** - 3D graphics library
- **[WebXR](https://immersiveweb.dev/)** - Virtual Reality support
- **[ethers.js](https://ethers.org/)** - Ethereum library
- **[Vite](https://vitejs.dev/)** - Build tool and dev server

## 🔧 Configuration

### Smart Contract Addresses

Update contract addresses in `js/web3Manager.js`:

```javascript
this.contractAddresses = {
    avatar: '0x...', // Your Avatar NFT contract
    wearable: '0x...', // Your Wearable NFT contract
    furniture: '0x...', // Your Furniture NFT contract
    art: '0x...', // Your Art NFT contract
};
```

### Supported Networks

- Ethereum Mainnet
- Goerli Testnet
- Sepolia Testnet
- Polygon Mainnet
- Polygon Mumbai
- And more EVM-compatible chains

## 🎨 Customization

### Adding New Furniture

Add new furniture items in `room.js`:

```javascript
createCustomFurniture(x, y, z) {
    // Your custom furniture code
}
```

### Adding New Avatar Styles

Extend the avatar in `avatar.js`:

```javascript
createCustomHairStyle(headGroup) {
    // Your custom hair style code
}
```

## 📜 Smart Contracts (Example)

The project expects ERC-721 compatible NFT contracts. Example interface:

```solidity
interface IMetaverseNFT {
    function mint(address to, string memory tokenURI) external returns (uint256);
    function balanceOf(address owner) external view returns (uint256);
    function tokenOfOwnerByIndex(address owner, uint256 index) external view returns (uint256);
    function tokenURI(uint256 tokenId) external view returns (string memory);
}
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by [The Sandbox](https://www.sandbox.game/) and [Decentraland](https://decentraland.org/)
- Three.js community for amazing examples
- Web3 community for pioneering decentralized virtual worlds

## 📞 Contact

- Twitter: [@yourhandle](https://twitter.com/yourhandle)
- Discord: [Join our server](https://discord.gg/yourserver)
- Email: your@email.com

---

Made with ❤️ and ☕ by [Your Name]
