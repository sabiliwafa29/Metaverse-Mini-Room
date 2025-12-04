import * as THREE from 'three';

export class Room {
    constructor(scene) {
        this.scene = scene;
        this.objects = [];
        this.interactiveObjects = [];
        this.animatedObjects = [];
    }

    async create() {
        // Create floor
        this.createFloor();
        
        // Create walls
        this.createWalls();
        
        // Create ceiling with lights
        this.createCeiling();
        
        // Add furniture
        this.createFurniture();
        
        // Add decorations
        this.createDecorations();
        
        // Add NFT display areas
        this.createNFTDisplays();
        
        // Add portal
        this.createPortal();
    }

    createFloor() {
        // Main floor with grid pattern
        const floorGeometry = new THREE.PlaneGeometry(30, 30, 30, 30);
        const floorMaterial = new THREE.MeshStandardMaterial({
            color: 0x2d2d44,
            roughness: 0.8,
            metalness: 0.2,
        });
        
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);
        
        // Grid overlay
        const gridHelper = new THREE.GridHelper(30, 30, 0x4a4a6a, 0x3a3a5a);
        gridHelper.position.y = 0.01;
        this.scene.add(gridHelper);
        
        // Glowing floor accents
        const accentGeometry = new THREE.RingGeometry(4, 4.2, 64);
        const accentMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide
        });
        
        const floorAccent = new THREE.Mesh(accentGeometry, accentMaterial);
        floorAccent.rotation.x = -Math.PI / 2;
        floorAccent.position.y = 0.02;
        this.scene.add(floorAccent);
        this.animatedObjects.push({ mesh: floorAccent, type: 'pulse' });
    }

    createWalls() {
        const wallMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a2e,
            roughness: 0.9,
            metalness: 0.1,
            transparent: true,
            opacity: 0.9
        });
        
        const wallGeometry = new THREE.PlaneGeometry(30, 10);
        
        // Back wall
        const backWall = new THREE.Mesh(wallGeometry, wallMaterial);
        backWall.position.set(0, 5, -15);
        backWall.receiveShadow = true;
        this.scene.add(backWall);
        
        // Front wall (with opening)
        const frontWall = new THREE.Mesh(wallGeometry, wallMaterial);
        frontWall.position.set(0, 5, 15);
        frontWall.rotation.y = Math.PI;
        frontWall.receiveShadow = true;
        this.scene.add(frontWall);
        
        // Left wall
        const leftWall = new THREE.Mesh(wallGeometry, wallMaterial);
        leftWall.position.set(-15, 5, 0);
        leftWall.rotation.y = Math.PI / 2;
        leftWall.receiveShadow = true;
        this.scene.add(leftWall);
        
        // Right wall
        const rightWall = new THREE.Mesh(wallGeometry, wallMaterial);
        rightWall.position.set(15, 5, 0);
        rightWall.rotation.y = -Math.PI / 2;
        rightWall.receiveShadow = true;
        this.scene.add(rightWall);
        
        // Add neon strips to walls
        this.addNeonStrips();
    }

    addNeonStrips() {
        const neonColors = [0xff00ff, 0x00ffff, 0xffff00, 0xff6600];
        
        neonColors.forEach((color, i) => {
            const stripGeometry = new THREE.BoxGeometry(0.1, 0.1, 28);
            const stripMaterial = new THREE.MeshBasicMaterial({ color });
            
            const strip = new THREE.Mesh(stripGeometry, stripMaterial);
            strip.position.set(-14.9, 2 + i * 1.5, 0);
            this.scene.add(strip);
            
            // Add glow effect
            const glowMaterial = new THREE.MeshBasicMaterial({
                color,
                transparent: true,
                opacity: 0.3
            });
            const glowGeometry = new THREE.BoxGeometry(0.5, 0.5, 28);
            const glow = new THREE.Mesh(glowGeometry, glowMaterial);
            glow.position.copy(strip.position);
            this.scene.add(glow);
            
            this.animatedObjects.push({ mesh: glow, type: 'glow', baseOpacity: 0.3 });
        });
    }

    createCeiling() {
        const ceilingGeometry = new THREE.PlaneGeometry(30, 30);
        const ceilingMaterial = new THREE.MeshStandardMaterial({
            color: 0x0d0d1a,
            roughness: 1,
            metalness: 0
        });
        
        const ceiling = new THREE.Mesh(ceilingGeometry, ceilingMaterial);
        ceiling.rotation.x = Math.PI / 2;
        ceiling.position.y = 10;
        this.scene.add(ceiling);
        
        // Hanging lights
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                const x = (i - 1.5) * 6;
                const z = (j - 1.5) * 6;
                this.createHangingLight(x, z);
            }
        }
    }

    createHangingLight(x, z) {
        const group = new THREE.Group();
        
        // Wire
        const wireGeometry = new THREE.CylinderGeometry(0.02, 0.02, 2);
        const wireMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
        const wire = new THREE.Mesh(wireGeometry, wireMaterial);
        wire.position.y = 9;
        group.add(wire);
        
        // Lamp shade
        const shadeGeometry = new THREE.ConeGeometry(0.5, 0.8, 16, 1, true);
        const shadeMaterial = new THREE.MeshStandardMaterial({
            color: 0x4a4a6a,
            side: THREE.DoubleSide
        });
        const shade = new THREE.Mesh(shadeGeometry, shadeMaterial);
        shade.position.y = 7.6;
        group.add(shade);
        
        // Light bulb
        const bulbGeometry = new THREE.SphereGeometry(0.15);
        const bulbMaterial = new THREE.MeshBasicMaterial({ color: 0xffffaa });
        const bulb = new THREE.Mesh(bulbGeometry, bulbMaterial);
        bulb.position.y = 7.5;
        group.add(bulb);
        
        group.position.set(x, 0, z);
        this.scene.add(group);
    }

    createFurniture() {
        // Central platform/stage
        this.createPlatform(0, 0, 0);
        
        // Seating area
        this.createSofa(-8, 0, -8);
        this.createSofa(8, 0, -8);
        
        // Tables
        this.createTable(-8, 0, -5);
        this.createTable(8, 0, -5);
        
        // Display pedestals
        for (let i = 0; i < 4; i++) {
            const angle = (i / 4) * Math.PI * 2;
            const x = Math.cos(angle) * 10;
            const z = Math.sin(angle) * 10;
            this.createPedestal(x, 0, z);
        }
    }

    createPlatform(x, y, z) {
        const group = new THREE.Group();
        
        // Main platform
        const platformGeometry = new THREE.CylinderGeometry(3, 3.5, 0.5, 32);
        const platformMaterial = new THREE.MeshStandardMaterial({
            color: 0x3a3a5a,
            roughness: 0.3,
            metalness: 0.7
        });
        const platform = new THREE.Mesh(platformGeometry, platformMaterial);
        platform.castShadow = true;
        platform.receiveShadow = true;
        group.add(platform);
        
        // Glowing ring
        const ringGeometry = new THREE.TorusGeometry(3.2, 0.1, 16, 64);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.8
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.26;
        group.add(ring);
        
        this.animatedObjects.push({ mesh: ring, type: 'rotate' });
        
        group.position.set(x, y + 0.25, z);
        this.scene.add(group);
    }

    createSofa(x, y, z) {
        const group = new THREE.Group();
        
        const sofaMaterial = new THREE.MeshStandardMaterial({
            color: 0x6a4c93,
            roughness: 0.9
        });
        
        // Base
        const baseGeometry = new THREE.BoxGeometry(3, 0.5, 1.2);
        const base = new THREE.Mesh(baseGeometry, sofaMaterial);
        base.position.y = 0.25;
        base.castShadow = true;
        base.receiveShadow = true;
        group.add(base);
        
        // Back rest
        const backGeometry = new THREE.BoxGeometry(3, 1, 0.3);
        const back = new THREE.Mesh(backGeometry, sofaMaterial);
        back.position.set(0, 0.75, -0.45);
        back.castShadow = true;
        group.add(back);
        
        // Arm rests
        const armGeometry = new THREE.BoxGeometry(0.3, 0.6, 1.2);
        const leftArm = new THREE.Mesh(armGeometry, sofaMaterial);
        leftArm.position.set(-1.35, 0.55, 0);
        leftArm.castShadow = true;
        group.add(leftArm);
        
        const rightArm = new THREE.Mesh(armGeometry, sofaMaterial);
        rightArm.position.set(1.35, 0.55, 0);
        rightArm.castShadow = true;
        group.add(rightArm);
        
        group.position.set(x, y, z);
        this.scene.add(group);
        this.interactiveObjects.push(group);
    }

    createTable(x, y, z) {
        const group = new THREE.Group();
        
        // Table top
        const topGeometry = new THREE.CylinderGeometry(0.8, 0.8, 0.1, 32);
        const topMaterial = new THREE.MeshStandardMaterial({
            color: 0x2d2d44,
            roughness: 0.2,
            metalness: 0.8
        });
        const top = new THREE.Mesh(topGeometry, topMaterial);
        top.position.y = 0.7;
        top.castShadow = true;
        top.receiveShadow = true;
        group.add(top);
        
        // Leg
        const legGeometry = new THREE.CylinderGeometry(0.1, 0.15, 0.7, 16);
        const legMaterial = new THREE.MeshStandardMaterial({
            color: 0x4a4a6a,
            metalness: 0.9
        });
        const leg = new THREE.Mesh(legGeometry, legMaterial);
        leg.position.y = 0.35;
        leg.castShadow = true;
        group.add(leg);
        
        // Glowing base
        const baseGeometry = new THREE.TorusGeometry(0.3, 0.05, 8, 32);
        const baseMaterial = new THREE.MeshBasicMaterial({
            color: 0xff00ff,
            transparent: true,
            opacity: 0.6
        });
        const base = new THREE.Mesh(baseGeometry, baseMaterial);
        base.rotation.x = Math.PI / 2;
        base.position.y = 0.02;
        group.add(base);
        
        this.animatedObjects.push({ mesh: base, type: 'glow', baseOpacity: 0.6 });
        
        group.position.set(x, y, z);
        this.scene.add(group);
    }

    createPedestal(x, y, z) {
        const group = new THREE.Group();
        
        // Base
        const baseGeometry = new THREE.CylinderGeometry(0.5, 0.6, 0.2, 32);
        const baseMaterial = new THREE.MeshStandardMaterial({
            color: 0x2d2d44,
            metalness: 0.9,
            roughness: 0.1
        });
        const base = new THREE.Mesh(baseGeometry, baseMaterial);
        base.position.y = 0.1;
        base.castShadow = true;
        base.receiveShadow = true;
        group.add(base);
        
        // Column
        const columnGeometry = new THREE.CylinderGeometry(0.15, 0.15, 1.2, 16);
        const columnMaterial = new THREE.MeshStandardMaterial({
            color: 0x4a4a6a,
            metalness: 0.8
        });
        const column = new THREE.Mesh(columnGeometry, columnMaterial);
        column.position.y = 0.8;
        column.castShadow = true;
        group.add(column);
        
        // Top platform
        const topGeometry = new THREE.CylinderGeometry(0.4, 0.3, 0.15, 32);
        const top = new THREE.Mesh(topGeometry, baseMaterial);
        top.position.y = 1.5;
        top.castShadow = true;
        group.add(top);
        
        // Holographic display item (placeholder)
        const hologramGeometry = new THREE.IcosahedronGeometry(0.3, 0);
        const hologramMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            wireframe: true,
            transparent: true,
            opacity: 0.7
        });
        const hologram = new THREE.Mesh(hologramGeometry, hologramMaterial);
        hologram.position.y = 2;
        group.add(hologram);
        
        this.animatedObjects.push({ mesh: hologram, type: 'float', baseY: 2 });
        
        group.position.set(x, y, z);
        this.scene.add(group);
        this.interactiveObjects.push(group);
    }

    createDecorations() {
        // Floating particles
        this.createParticles();
        
        // Plants
        this.createPlant(-12, 0, -12);
        this.createPlant(12, 0, -12);
        this.createPlant(-12, 0, 12);
        this.createPlant(12, 0, 12);
    }

    createParticles() {
        const particlesGeometry = new THREE.BufferGeometry();
        const particleCount = 500;
        
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        
        const colorOptions = [
            new THREE.Color(0x00ffff),
            new THREE.Color(0xff00ff),
            new THREE.Color(0xffff00),
            new THREE.Color(0x00ff00)
        ];
        
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 28;
            positions[i * 3 + 1] = Math.random() * 9 + 0.5;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 28;
            
            const color = colorOptions[Math.floor(Math.random() * colorOptions.length)];
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }
        
        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const particlesMaterial = new THREE.PointsMaterial({
            size: 0.05,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });
        
        this.particles = new THREE.Points(particlesGeometry, particlesMaterial);
        this.scene.add(this.particles);
    }

    createPlant(x, y, z) {
        const group = new THREE.Group();
        
        // Pot
        const potGeometry = new THREE.CylinderGeometry(0.3, 0.2, 0.4, 16);
        const potMaterial = new THREE.MeshStandardMaterial({
            color: 0x4a3728,
            roughness: 0.9
        });
        const pot = new THREE.Mesh(potGeometry, potMaterial);
        pot.position.y = 0.2;
        pot.castShadow = true;
        group.add(pot);
        
        // Plant (simple geometric)
        const plantMaterial = new THREE.MeshStandardMaterial({
            color: 0x228b22,
            roughness: 0.8
        });
        
        for (let i = 0; i < 5; i++) {
            const leafGeometry = new THREE.ConeGeometry(0.15, 0.8, 4);
            const leaf = new THREE.Mesh(leafGeometry, plantMaterial);
            const angle = (i / 5) * Math.PI * 2;
            leaf.position.set(
                Math.cos(angle) * 0.15,
                0.6 + Math.random() * 0.3,
                Math.sin(angle) * 0.15
            );
            leaf.rotation.z = (Math.random() - 0.5) * 0.5;
            leaf.castShadow = true;
            group.add(leaf);
        }
        
        group.position.set(x, y, z);
        this.scene.add(group);
    }

    createNFTDisplays() {
        // NFT Gallery wall
        const galleryPositions = [
            { x: -14.9, y: 4, z: -8 },
            { x: -14.9, y: 4, z: -4 },
            { x: -14.9, y: 4, z: 0 },
            { x: -14.9, y: 4, z: 4 },
            { x: -14.9, y: 4, z: 8 },
        ];
        
        galleryPositions.forEach((pos, i) => {
            this.createNFTFrame(pos.x, pos.y, pos.z, i);
        });
    }

    createNFTFrame(x, y, z, index) {
        const group = new THREE.Group();
        
        // Frame
        const frameGeometry = new THREE.BoxGeometry(0.1, 2, 2);
        const frameMaterial = new THREE.MeshStandardMaterial({
            color: 0xffd700,
            metalness: 0.9,
            roughness: 0.1
        });
        const frame = new THREE.Mesh(frameGeometry, frameMaterial);
        group.add(frame);
        
        // Canvas (placeholder for NFT image)
        const canvasGeometry = new THREE.PlaneGeometry(1.6, 1.6);
        const colors = [0xff6b6b, 0x4ecdc4, 0xffe66d, 0x95e1d3, 0x6a4c93];
        const canvasMaterial = new THREE.MeshBasicMaterial({
            color: colors[index % colors.length],
        });
        const canvas = new THREE.Mesh(canvasGeometry, canvasMaterial);
        canvas.position.x = 0.06;
        canvas.rotation.y = Math.PI / 2;
        group.add(canvas);
        
        // Spotlight
        const spotlight = new THREE.SpotLight(0xffffff, 0.5, 5, Math.PI / 6);
        spotlight.position.set(2, 2, 0);
        spotlight.target = canvas;
        group.add(spotlight);
        
        group.position.set(x, y, z);
        this.scene.add(group);
        this.interactiveObjects.push(group);
    }

    createPortal() {
        const group = new THREE.Group();
        
        // Portal ring
        const ringGeometry = new THREE.TorusGeometry(2, 0.2, 16, 64);
        const ringMaterial = new THREE.MeshStandardMaterial({
            color: 0x9b59b6,
            metalness: 0.9,
            roughness: 0.1,
            emissive: 0x9b59b6,
            emissiveIntensity: 0.3
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        group.add(ring);
        
        // Portal surface
        const portalGeometry = new THREE.CircleGeometry(1.8, 64);
        const portalMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                varying vec2 vUv;
                
                void main() {
                    vec2 center = vUv - 0.5;
                    float dist = length(center);
                    float angle = atan(center.y, center.x);
                    
                    float wave = sin(dist * 20.0 - time * 3.0 + angle * 3.0) * 0.5 + 0.5;
                    
                    vec3 color1 = vec3(0.6, 0.2, 0.8);
                    vec3 color2 = vec3(0.2, 0.8, 0.9);
                    vec3 color = mix(color1, color2, wave);
                    
                    float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
                    
                    gl_FragColor = vec4(color, alpha * 0.8);
                }
            `,
            transparent: true,
            side: THREE.DoubleSide
        });
        const portal = new THREE.Mesh(portalGeometry, portalMaterial);
        group.add(portal);
        
        this.animatedObjects.push({ mesh: portal, type: 'portal' });
        
        // Position at back of room
        group.position.set(0, 3, -14.5);
        this.scene.add(group);
        this.interactiveObjects.push(group);
    }

    update(delta) {
        const time = performance.now() * 0.001;
        
        // Update animated objects
        this.animatedObjects.forEach(obj => {
            switch (obj.type) {
                case 'pulse':
                    obj.mesh.material.opacity = 0.3 + Math.sin(time * 2) * 0.2;
                    break;
                case 'glow':
                    obj.mesh.material.opacity = obj.baseOpacity + Math.sin(time * 3) * 0.2;
                    break;
                case 'rotate':
                    obj.mesh.rotation.z += delta * 0.5;
                    break;
                case 'float':
                    obj.mesh.position.y = obj.baseY + Math.sin(time * 2) * 0.2;
                    obj.mesh.rotation.y += delta;
                    obj.mesh.rotation.x += delta * 0.5;
                    break;
                case 'portal':
                    if (obj.mesh.material.uniforms) {
                        obj.mesh.material.uniforms.time.value = time;
                    }
                    break;
            }
        });
        
        // Update particles
        if (this.particles) {
            const positions = this.particles.geometry.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) {
                positions[i + 1] += Math.sin(time + positions[i]) * 0.002;
            }
            this.particles.geometry.attributes.position.needsUpdate = true;
        }
    }
}
