import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { VRButton } from 'three/examples/jsm/webxr/VRButton.js';
import { Avatar } from './avatar.js';
import { Room } from './room.js';
import { NFTManager } from './nftManager.js';
import { Web3Manager } from './web3Manager.js';
import { UIManager } from './uiManager.js';

class MetaverseApp {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.avatar = null;
        this.room = null;
        this.nftManager = null;
        this.web3Manager = null;
        this.uiManager = null;
        this.clock = new THREE.Clock();
        this.keys = {};
        this.mouseMovement = { x: 0, y: 0 };
        this.isPointerLocked = false;
        
        this.init();
    }

    async init() {
        // Initialize Three.js
        this.initThree();
        
        // Initialize managers
        this.web3Manager = new Web3Manager();
        this.nftManager = new NFTManager(this.web3Manager);
        this.uiManager = new UIManager(this);
        
        // Create the room
        this.room = new Room(this.scene);
        await this.room.create();
        
        // Create avatar
        this.avatar = new Avatar(this.scene);
        await this.avatar.create();
        
        // Setup controls and events
        this.setupControls();
        this.setupEventListeners();
        
        // Hide loading screen
        setTimeout(() => {
            document.getElementById('loading-screen').classList.add('hidden');
        }, 1500);
        
        // Start animation loop
        this.animate();
    }

    initThree() {
        const container = document.getElementById('canvas-container');
        
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x1a1a2e);
        this.scene.fog = new THREE.Fog(0x1a1a2e, 10, 50);
        
        // Camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 2, 5);
        
        // Renderer
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true,
            alpha: true 
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.xr.enabled = true;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1;
        
        container.appendChild(this.renderer.domElement);
        
        // VR Button
        const vrButton = VRButton.createButton(this.renderer);
        vrButton.id = 'vr-button';
        vrButton.style.display = 'none';
        document.body.appendChild(vrButton);
        
        // Lighting
        this.setupLighting();
    }

    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
        this.scene.add(ambientLight);
        
        // Main directional light (sun)
        const sunLight = new THREE.DirectionalLight(0xffffff, 1);
        sunLight.position.set(10, 20, 10);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.width = 2048;
        sunLight.shadow.mapSize.height = 2048;
        sunLight.shadow.camera.near = 0.5;
        sunLight.shadow.camera.far = 50;
        sunLight.shadow.camera.left = -20;
        sunLight.shadow.camera.right = 20;
        sunLight.shadow.camera.top = 20;
        sunLight.shadow.camera.bottom = -20;
        this.scene.add(sunLight);
        
        // Fill light
        const fillLight = new THREE.DirectionalLight(0x8888ff, 0.3);
        fillLight.position.set(-10, 10, -10);
        this.scene.add(fillLight);
        
        // Point lights for atmosphere
        const colors = [0xff6b6b, 0x4ecdc4, 0xffe66d, 0x95e1d3];
        colors.forEach((color, i) => {
            const pointLight = new THREE.PointLight(color, 0.5, 15);
            const angle = (i / colors.length) * Math.PI * 2;
            pointLight.position.set(
                Math.cos(angle) * 8,
                3,
                Math.sin(angle) * 8
            );
            this.scene.add(pointLight);
        });
    }

    setupControls() {
        // Orbit controls for non-VR mode
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 2;
        this.controls.maxDistance = 20;
        this.controls.maxPolarAngle = Math.PI / 2;
        this.controls.target.set(0, 1, 0);
    }

    setupEventListeners() {
        // Window resize
        window.addEventListener('resize', () => this.onWindowResize());
        
        // Keyboard controls
        window.addEventListener('keydown', (e) => this.onKeyDown(e));
        window.addEventListener('keyup', (e) => this.onKeyUp(e));
        
        // Pointer lock for first-person mode
        this.renderer.domElement.addEventListener('click', () => {
            if (!this.isPointerLocked) {
                this.renderer.domElement.requestPointerLock();
            }
        });
        
        document.addEventListener('pointerlockchange', () => {
            this.isPointerLocked = document.pointerLockElement === this.renderer.domElement;
            if (this.isPointerLocked) {
                this.controls.enabled = false;
            } else {
                this.controls.enabled = true;
            }
        });
        
        document.addEventListener('mousemove', (e) => {
            if (this.isPointerLocked) {
                this.mouseMovement.x = e.movementX;
                this.mouseMovement.y = e.movementY;
            }
        });
    }

    onKeyDown(event) {
        this.keys[event.code] = true;
    }

    onKeyUp(event) {
        this.keys[event.code] = false;
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    updateMovement(delta) {
        if (!this.avatar || !this.avatar.mesh) return;
        
        const speed = 5 * delta;
        const rotationSpeed = 2 * delta;
        
        // Get camera direction
        const cameraDirection = new THREE.Vector3();
        this.camera.getWorldDirection(cameraDirection);
        cameraDirection.y = 0;
        cameraDirection.normalize();
        
        const cameraRight = new THREE.Vector3();
        cameraRight.crossVectors(cameraDirection, new THREE.Vector3(0, 1, 0));
        
        let moved = false;
        
        // Movement
        if (this.keys['KeyW'] || this.keys['ArrowUp']) {
            this.avatar.mesh.position.add(cameraDirection.clone().multiplyScalar(speed));
            moved = true;
        }
        if (this.keys['KeyS'] || this.keys['ArrowDown']) {
            this.avatar.mesh.position.add(cameraDirection.clone().multiplyScalar(-speed));
            moved = true;
        }
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) {
            this.avatar.mesh.position.add(cameraRight.clone().multiplyScalar(-speed));
            moved = true;
        }
        if (this.keys['KeyD'] || this.keys['ArrowRight']) {
            this.avatar.mesh.position.add(cameraRight.clone().multiplyScalar(speed));
            moved = true;
        }
        
        // Update avatar animation state
        if (moved) {
            this.avatar.setWalking(true);
            // Make avatar face movement direction
            const moveDir = new THREE.Vector3();
            if (this.keys['KeyW'] || this.keys['ArrowUp']) moveDir.add(cameraDirection);
            if (this.keys['KeyS'] || this.keys['ArrowDown']) moveDir.sub(cameraDirection);
            if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveDir.sub(cameraRight);
            if (this.keys['KeyD'] || this.keys['ArrowRight']) moveDir.add(cameraRight);
            
            if (moveDir.length() > 0) {
                const targetRotation = Math.atan2(moveDir.x, moveDir.z);
                this.avatar.mesh.rotation.y = THREE.MathUtils.lerp(
                    this.avatar.mesh.rotation.y,
                    targetRotation,
                    0.1
                );
            }
        } else {
            this.avatar.setWalking(false);
        }
        
        // Mouse look in first-person mode
        if (this.isPointerLocked) {
            this.camera.rotation.y -= this.mouseMovement.x * 0.002;
            this.camera.rotation.x -= this.mouseMovement.y * 0.002;
            this.camera.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.camera.rotation.x));
            this.mouseMovement.x = 0;
            this.mouseMovement.y = 0;
        }
        
        // Keep avatar in bounds
        const bounds = 12;
        this.avatar.mesh.position.x = Math.max(-bounds, Math.min(bounds, this.avatar.mesh.position.x));
        this.avatar.mesh.position.z = Math.max(-bounds, Math.min(bounds, this.avatar.mesh.position.z));
        
        // Update camera to follow avatar in third-person mode
        if (!this.isPointerLocked) {
            this.controls.target.copy(this.avatar.mesh.position).add(new THREE.Vector3(0, 1.5, 0));
        }
    }

    animate() {
        this.renderer.setAnimationLoop(() => {
            const delta = this.clock.getDelta();
            
            // Update movement
            this.updateMovement(delta);
            
            // Update avatar animation
            if (this.avatar) {
                this.avatar.update(delta);
            }
            
            // Update room animations
            if (this.room) {
                this.room.update(delta);
            }
            
            // Update controls
            if (this.controls && this.controls.enabled) {
                this.controls.update();
            }
            
            // Render
            this.renderer.render(this.scene, this.camera);
        });
    }
}

// Start the application
window.addEventListener('DOMContentLoaded', () => {
    window.metaverseApp = new MetaverseApp();
});
