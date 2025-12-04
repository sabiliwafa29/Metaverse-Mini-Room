import * as THREE from 'three';

export class Avatar {
    constructor(scene) {
        this.scene = scene;
        this.mesh = null;
        this.parts = {};
        this.isWalking = false;
        this.walkCycle = 0;
        this.config = {
            skinColor: 0xf5d0c5,
            hairColor: 0x3d2314,
            hairStyle: 'default',
            outfitColor: 0x4a90d9,
            outfitStyle: 'casual',
            accessories: []
        };
        this.nftAssets = {
            hat: null,
            glasses: null,
            backpack: null,
            pet: null
        };
    }

    async create() {
        this.mesh = new THREE.Group();
        
        // Create body parts
        this.createBody();
        this.createHead();
        this.createArms();
        this.createLegs();
        
        // Position avatar
        this.mesh.position.set(0, 0, 2);
        
        // Add shadow
        this.createShadow();
        
        this.scene.add(this.mesh);
    }

    createBody() {
        // Torso
        const torsoGeometry = new THREE.CylinderGeometry(0.25, 0.3, 0.6, 8);
        const torsoMaterial = new THREE.MeshStandardMaterial({
            color: this.config.outfitColor,
            roughness: 0.8
        });
        const torso = new THREE.Mesh(torsoGeometry, torsoMaterial);
        torso.position.y = 1.1;
        torso.castShadow = true;
        this.parts.torso = torso;
        this.mesh.add(torso);
        
        // Shoulders
        const shoulderGeometry = new THREE.SphereGeometry(0.28, 16, 8);
        const shoulders = new THREE.Mesh(shoulderGeometry, torsoMaterial);
        shoulders.scale.y = 0.5;
        shoulders.position.y = 1.4;
        shoulders.castShadow = true;
        this.parts.shoulders = shoulders;
        this.mesh.add(shoulders);
    }

    createHead() {
        const headGroup = new THREE.Group();
        
        // Head base
        const headGeometry = new THREE.SphereGeometry(0.22, 16, 16);
        const skinMaterial = new THREE.MeshStandardMaterial({
            color: this.config.skinColor,
            roughness: 0.7
        });
        const head = new THREE.Mesh(headGeometry, skinMaterial);
        head.castShadow = true;
        headGroup.add(head);
        
        // Face features
        // Eyes
        const eyeGeometry = new THREE.SphereGeometry(0.04, 8, 8);
        const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x333333 });
        
        const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        leftEye.position.set(-0.08, 0.03, 0.18);
        headGroup.add(leftEye);
        
        const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        rightEye.position.set(0.08, 0.03, 0.18);
        headGroup.add(rightEye);
        
        // Eye whites
        const eyeWhiteGeometry = new THREE.SphereGeometry(0.05, 8, 8);
        const eyeWhiteMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
        
        const leftEyeWhite = new THREE.Mesh(eyeWhiteGeometry, eyeWhiteMaterial);
        leftEyeWhite.position.set(-0.08, 0.03, 0.16);
        headGroup.add(leftEyeWhite);
        
        const rightEyeWhite = new THREE.Mesh(eyeWhiteGeometry, eyeWhiteMaterial);
        rightEyeWhite.position.set(0.08, 0.03, 0.16);
        headGroup.add(rightEyeWhite);
        
        // Mouth
        const mouthGeometry = new THREE.TorusGeometry(0.05, 0.015, 8, 16, Math.PI);
        const mouthMaterial = new THREE.MeshBasicMaterial({ color: 0xcc6666 });
        const mouth = new THREE.Mesh(mouthGeometry, mouthMaterial);
        mouth.position.set(0, -0.08, 0.18);
        mouth.rotation.z = Math.PI;
        headGroup.add(mouth);
        this.parts.mouth = mouth;
        
        // Nose
        const noseGeometry = new THREE.ConeGeometry(0.03, 0.06, 8);
        const nose = new THREE.Mesh(noseGeometry, skinMaterial);
        nose.position.set(0, -0.02, 0.2);
        nose.rotation.x = Math.PI / 2;
        headGroup.add(nose);
        
        // Hair
        this.createHair(headGroup);
        
        // Ears
        const earGeometry = new THREE.SphereGeometry(0.05, 8, 8);
        const leftEar = new THREE.Mesh(earGeometry, skinMaterial);
        leftEar.position.set(-0.22, 0, 0);
        leftEar.scale.z = 0.5;
        headGroup.add(leftEar);
        
        const rightEar = new THREE.Mesh(earGeometry, skinMaterial);
        rightEar.position.set(0.22, 0, 0);
        rightEar.scale.z = 0.5;
        headGroup.add(rightEar);
        
        headGroup.position.y = 1.7;
        this.parts.head = headGroup;
        this.mesh.add(headGroup);
    }

    createHair(headGroup) {
        const hairMaterial = new THREE.MeshStandardMaterial({
            color: this.config.hairColor,
            roughness: 0.9
        });
        
        const hairGroup = new THREE.Group();
        
        switch (this.config.hairStyle) {
            case 'spiky':
                // Spiky hair
                for (let i = 0; i < 12; i++) {
                    const spikeGeometry = new THREE.ConeGeometry(0.05, 0.15, 4);
                    const spike = new THREE.Mesh(spikeGeometry, hairMaterial);
                    const angle = (i / 12) * Math.PI * 2;
                    const radius = 0.15;
                    spike.position.set(
                        Math.cos(angle) * radius,
                        0.18 + Math.random() * 0.08,
                        Math.sin(angle) * radius
                    );
                    spike.rotation.z = (Math.random() - 0.5) * 0.5;
                    hairGroup.add(spike);
                }
                break;
                
            case 'long':
                // Long hair
                const longHairGeometry = new THREE.SphereGeometry(0.25, 16, 16);
                const longHair = new THREE.Mesh(longHairGeometry, hairMaterial);
                longHair.scale.set(1, 1.2, 0.9);
                longHair.position.y = 0.08;
                hairGroup.add(longHair);
                
                // Back hair
                const backHairGeometry = new THREE.CylinderGeometry(0.15, 0.1, 0.4, 8);
                const backHair = new THREE.Mesh(backHairGeometry, hairMaterial);
                backHair.position.set(0, -0.1, -0.15);
                hairGroup.add(backHair);
                break;
                
            default:
                // Default short hair
                const shortHairGeometry = new THREE.SphereGeometry(0.24, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
                const shortHair = new THREE.Mesh(shortHairGeometry, hairMaterial);
                shortHair.position.y = 0.05;
                hairGroup.add(shortHair);
        }
        
        this.parts.hair = hairGroup;
        headGroup.add(hairGroup);
    }

    createArms() {
        const skinMaterial = new THREE.MeshStandardMaterial({
            color: this.config.skinColor,
            roughness: 0.7
        });
        
        // Left arm
        const leftArmGroup = new THREE.Group();
        
        const upperArmGeometry = new THREE.CylinderGeometry(0.06, 0.07, 0.3, 8);
        const upperArmMaterial = new THREE.MeshStandardMaterial({
            color: this.config.outfitColor,
            roughness: 0.8
        });
        
        const leftUpperArm = new THREE.Mesh(upperArmGeometry, upperArmMaterial);
        leftUpperArm.position.y = -0.15;
        leftUpperArm.castShadow = true;
        leftArmGroup.add(leftUpperArm);
        
        const lowerArmGeometry = new THREE.CylinderGeometry(0.05, 0.06, 0.25, 8);
        const leftLowerArm = new THREE.Mesh(lowerArmGeometry, skinMaterial);
        leftLowerArm.position.y = -0.4;
        leftLowerArm.castShadow = true;
        leftArmGroup.add(leftLowerArm);
        
        // Hand
        const handGeometry = new THREE.SphereGeometry(0.06, 8, 8);
        const leftHand = new THREE.Mesh(handGeometry, skinMaterial);
        leftHand.position.y = -0.55;
        leftHand.scale.y = 1.2;
        leftArmGroup.add(leftHand);
        
        leftArmGroup.position.set(-0.35, 1.35, 0);
        this.parts.leftArm = leftArmGroup;
        this.mesh.add(leftArmGroup);
        
        // Right arm (mirror of left)
        const rightArmGroup = leftArmGroup.clone();
        rightArmGroup.position.set(0.35, 1.35, 0);
        this.parts.rightArm = rightArmGroup;
        this.mesh.add(rightArmGroup);
    }

    createLegs() {
        const pantsMaterial = new THREE.MeshStandardMaterial({
            color: 0x2c3e50,
            roughness: 0.8
        });
        
        const shoeMaterial = new THREE.MeshStandardMaterial({
            color: 0x333333,
            roughness: 0.6
        });
        
        // Left leg
        const leftLegGroup = new THREE.Group();
        
        const upperLegGeometry = new THREE.CylinderGeometry(0.09, 0.08, 0.35, 8);
        const leftUpperLeg = new THREE.Mesh(upperLegGeometry, pantsMaterial);
        leftUpperLeg.position.y = -0.175;
        leftUpperLeg.castShadow = true;
        leftLegGroup.add(leftUpperLeg);
        
        const lowerLegGeometry = new THREE.CylinderGeometry(0.07, 0.06, 0.35, 8);
        const leftLowerLeg = new THREE.Mesh(lowerLegGeometry, pantsMaterial);
        leftLowerLeg.position.y = -0.5;
        leftLowerLeg.castShadow = true;
        leftLegGroup.add(leftLowerLeg);
        
        // Shoe
        const shoeGeometry = new THREE.BoxGeometry(0.12, 0.08, 0.2);
        const leftShoe = new THREE.Mesh(shoeGeometry, shoeMaterial);
        leftShoe.position.set(0, -0.7, 0.04);
        leftShoe.castShadow = true;
        leftLegGroup.add(leftShoe);
        
        leftLegGroup.position.set(-0.12, 0.8, 0);
        this.parts.leftLeg = leftLegGroup;
        this.mesh.add(leftLegGroup);
        
        // Right leg
        const rightLegGroup = leftLegGroup.clone();
        rightLegGroup.position.set(0.12, 0.8, 0);
        this.parts.rightLeg = rightLegGroup;
        this.mesh.add(rightLegGroup);
    }

    createShadow() {
        const shadowGeometry = new THREE.CircleGeometry(0.4, 16);
        const shadowMaterial = new THREE.MeshBasicMaterial({
            color: 0x000000,
            transparent: true,
            opacity: 0.3
        });
        const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.y = 0.01;
        this.parts.shadow = shadow;
        this.mesh.add(shadow);
    }

    setWalking(walking) {
        this.isWalking = walking;
    }

    update(delta) {
        if (!this.mesh) return;
        
        // Walking animation
        if (this.isWalking) {
            this.walkCycle += delta * 10;
            
            // Leg animation
            const legSwing = Math.sin(this.walkCycle) * 0.4;
            if (this.parts.leftLeg) {
                this.parts.leftLeg.rotation.x = legSwing;
            }
            if (this.parts.rightLeg) {
                this.parts.rightLeg.rotation.x = -legSwing;
            }
            
            // Arm animation (opposite to legs)
            const armSwing = Math.sin(this.walkCycle) * 0.3;
            if (this.parts.leftArm) {
                this.parts.leftArm.rotation.x = -armSwing;
            }
            if (this.parts.rightArm) {
                this.parts.rightArm.rotation.x = armSwing;
            }
            
            // Slight body bob
            const bodyBob = Math.abs(Math.sin(this.walkCycle * 2)) * 0.02;
            this.mesh.position.y = bodyBob;
            
        } else {
            // Idle animation
            const idleTime = performance.now() * 0.001;
            
            // Subtle breathing
            if (this.parts.torso) {
                this.parts.torso.scale.y = 1 + Math.sin(idleTime * 2) * 0.02;
            }
            
            // Slight sway
            if (this.parts.head) {
                this.parts.head.rotation.z = Math.sin(idleTime * 0.5) * 0.02;
            }
            
            // Reset limb positions
            if (this.parts.leftLeg) {
                this.parts.leftLeg.rotation.x *= 0.9;
            }
            if (this.parts.rightLeg) {
                this.parts.rightLeg.rotation.x *= 0.9;
            }
            if (this.parts.leftArm) {
                this.parts.leftArm.rotation.x *= 0.9;
            }
            if (this.parts.rightArm) {
                this.parts.rightArm.rotation.x *= 0.9;
            }
        }
        
        // Update shadow size based on height
        if (this.parts.shadow) {
            const height = this.mesh.position.y;
            const scale = 1 - height * 0.1;
            this.parts.shadow.scale.set(scale, scale, scale);
            this.parts.shadow.position.y = 0.01 - this.mesh.position.y;
        }
    }

    // Customization methods
    setSkinColor(color) {
        this.config.skinColor = color;
        const skinMaterial = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.7
        });
        
        // Update all skin-colored parts
        // This would need to traverse and update materials
    }

    setHairColor(color) {
        this.config.hairColor = color;
        if (this.parts.hair) {
            this.parts.hair.traverse((child) => {
                if (child.isMesh) {
                    child.material.color.set(color);
                }
            });
        }
    }

    setHairStyle(style) {
        this.config.hairStyle = style;
        // Would need to regenerate hair
    }

    setOutfitColor(color) {
        this.config.outfitColor = color;
        if (this.parts.torso) {
            this.parts.torso.material.color.set(color);
        }
        if (this.parts.shoulders) {
            this.parts.shoulders.material.color.set(color);
        }
    }

    // NFT Asset methods
    equipNFT(type, nftData) {
        switch (type) {
            case 'hat':
                this.equipHat(nftData);
                break;
            case 'glasses':
                this.equipGlasses(nftData);
                break;
            case 'backpack':
                this.equipBackpack(nftData);
                break;
            case 'pet':
                this.spawnPet(nftData);
                break;
        }
    }

    equipHat(nftData) {
        // Remove existing hat
        if (this.nftAssets.hat) {
            this.parts.head.remove(this.nftAssets.hat);
        }
        
        // Create hat based on NFT data
        const hatGeometry = new THREE.CylinderGeometry(0.2, 0.25, 0.15, 16);
        const hatMaterial = new THREE.MeshStandardMaterial({
            color: nftData.color || 0xff0000,
            metalness: 0.3
        });
        const hat = new THREE.Mesh(hatGeometry, hatMaterial);
        hat.position.y = 0.25;
        
        // Brim
        const brimGeometry = new THREE.CylinderGeometry(0.35, 0.35, 0.03, 16);
        const brim = new THREE.Mesh(brimGeometry, hatMaterial);
        brim.position.y = -0.06;
        hat.add(brim);
        
        this.parts.head.add(hat);
        this.nftAssets.hat = hat;
    }

    equipGlasses(nftData) {
        if (this.nftAssets.glasses) {
            this.parts.head.remove(this.nftAssets.glasses);
        }
        
        const glassesGroup = new THREE.Group();
        const frameMaterial = new THREE.MeshStandardMaterial({
            color: nftData.color || 0x333333,
            metalness: 0.8
        });
        
        // Frame
        const frameGeometry = new THREE.TorusGeometry(0.05, 0.01, 8, 16);
        
        const leftLens = new THREE.Mesh(frameGeometry, frameMaterial);
        leftLens.position.set(-0.08, 0.03, 0.2);
        leftLens.rotation.y = Math.PI / 2;
        glassesGroup.add(leftLens);
        
        const rightLens = new THREE.Mesh(frameGeometry, frameMaterial);
        rightLens.position.set(0.08, 0.03, 0.2);
        rightLens.rotation.y = Math.PI / 2;
        glassesGroup.add(rightLens);
        
        // Bridge
        const bridgeGeometry = new THREE.CylinderGeometry(0.008, 0.008, 0.05, 8);
        const bridge = new THREE.Mesh(bridgeGeometry, frameMaterial);
        bridge.position.set(0, 0.03, 0.2);
        bridge.rotation.z = Math.PI / 2;
        glassesGroup.add(bridge);
        
        this.parts.head.add(glassesGroup);
        this.nftAssets.glasses = glassesGroup;
    }

    equipBackpack(nftData) {
        if (this.nftAssets.backpack) {
            this.mesh.remove(this.nftAssets.backpack);
        }
        
        const backpackGeometry = new THREE.BoxGeometry(0.35, 0.4, 0.15);
        const backpackMaterial = new THREE.MeshStandardMaterial({
            color: nftData.color || 0x8b4513,
            roughness: 0.8
        });
        const backpack = new THREE.Mesh(backpackGeometry, backpackMaterial);
        backpack.position.set(0, 1.2, -0.25);
        backpack.castShadow = true;
        
        this.mesh.add(backpack);
        this.nftAssets.backpack = backpack;
    }

    spawnPet(nftData) {
        if (this.nftAssets.pet) {
            this.scene.remove(this.nftAssets.pet);
        }
        
        // Simple pet (like a floating companion)
        const petGroup = new THREE.Group();
        
        const bodyGeometry = new THREE.SphereGeometry(0.15, 16, 16);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: nftData.color || 0x00ffff,
            emissive: nftData.color || 0x00ffff,
            emissiveIntensity: 0.3
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        petGroup.add(body);
        
        // Eyes
        const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const eyeGeometry = new THREE.SphereGeometry(0.03, 8, 8);
        
        const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        leftEye.position.set(-0.05, 0.02, 0.12);
        petGroup.add(leftEye);
        
        const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        rightEye.position.set(0.05, 0.02, 0.12);
        petGroup.add(rightEye);
        
        petGroup.position.set(0.5, 1.5, 0);
        petGroup.userData.followTarget = this.mesh;
        
        this.scene.add(petGroup);
        this.nftAssets.pet = petGroup;
    }

    // Export avatar configuration as NFT metadata
    exportAsNFT() {
        return {
            name: 'Metaverse Avatar',
            description: 'A unique avatar for the Metaverse Mini Room',
            attributes: [
                { trait_type: 'Skin Color', value: this.config.skinColor.toString(16) },
                { trait_type: 'Hair Color', value: this.config.hairColor.toString(16) },
                { trait_type: 'Hair Style', value: this.config.hairStyle },
                { trait_type: 'Outfit Color', value: this.config.outfitColor.toString(16) }
            ],
            config: { ...this.config }
        };
    }
}
