/* ==========================================================================
   MWT: Modern Tank Battles 3D - Complete Game Engine
   ========================================================================= */

// ==========================================================================
// 1. Procedural Audio Synthesizer (Modern Military Theme)
// ==========================================================================

class AudioSynthController {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.engineOsc = null;
        this.engineGain = null;
        this.isEngineRunning = false;
    }

    init() {
        if (this.ctx) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn("Web Audio API not supported", e);
        }
    }

    startEngine() {
        if (!this.enabled || this.isEngineRunning) return;
        this.init();
        if (!this.ctx) return;
        
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }

        // Heavy low-frequency diesel engine rumble
        this.engineOsc = this.ctx.createOscillator();
        this.engineOsc.type = 'sawtooth';
        this.engineOsc.frequency.setValueAtTime(32, this.ctx.currentTime); // Low frequency rumble

        // Lowpass filter to muffle the engine harshness
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(90, this.ctx.currentTime);

        this.engineGain = this.ctx.createGain();
        this.engineGain.gain.setValueAtTime(0.06, this.ctx.currentTime);

        this.engineOsc.connect(filter);
        filter.connect(this.engineGain);
        this.engineGain.connect(this.ctx.destination);

        this.engineOsc.start();
        this.isEngineRunning = true;
    }

    updateEnginePitch(speedRatio) {
        if (!this.isEngineRunning || !this.engineOsc) return;
        // Pitch rises from 32Hz to 60Hz depending on speed
        const targetPitch = 32 + speedRatio * 28;
        this.engineOsc.frequency.setTargetAtTime(targetPitch, this.ctx.currentTime, 0.1);
    }

    stopEngine() {
        if (this.engineOsc) {
            try { this.engineOsc.stop(); } catch(e){}
            this.engineOsc.disconnect();
            this.engineOsc = null;
        }
        if (this.engineGain) {
            this.engineGain.disconnect();
            this.engineGain = null;
        }
        this.isEngineRunning = false;
    }

    playShellLaunch() {
        if (!this.enabled || !this.ctx) return;
        // Cannon shell firing: heavy thud (low sine sweep + white noise blast)
        const now = this.ctx.currentTime;
        
        let osc = this.ctx.createOscillator();
        let gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.25);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(now + 0.25);

        // Noise element
        const bufferSize = this.ctx.sampleRate * 0.2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(120, now);
        filter.frequency.exponentialRampToValueAtTime(40, now + 0.2);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.4, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.ctx.destination);
        noise.start();
        noise.stop(now + 0.2);
    }

    playHit() {
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(now + 0.12);
    }

    playLaser() {
        // Coaxial MG fire
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        let osc = this.ctx.createOscillator();
        let gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.08);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(now + 0.08);
    }

    playMissileLaunch() {
        if (!this.enabled || !this.ctx) return;
        // ATGM whoosh sound: white noise with highpass sweep rising
        const now = this.ctx.currentTime;
        const duration = 0.45;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(100, now);
        filter.frequency.exponentialRampToValueAtTime(1200, now + duration);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start();
        noise.stop(now + duration);
    }

    playExplosion() {
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const duration = 0.6;
        
        // Low sine thump
        let osc = this.ctx.createOscillator();
        let gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(90, now);
        osc.frequency.exponentialRampToValueAtTime(10, now + 0.5);
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(now + 0.5);

        // Heavy Noise rumble
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, now);
        filter.frequency.exponentialRampToValueAtTime(20, now + duration);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.45, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.ctx.destination);
        noise.start();
        noise.stop(now + duration);
    }

    playLockonBeep(completed = false) {
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        let osc = this.ctx.createOscillator();
        let gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(completed ? 1000 : 700, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (completed ? 0.25 : 0.08));

        osc.start();
        osc.stop(now + (completed ? 0.25 : 0.08));
    }

    playJetFlyby() {
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const duration = 2.0;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.setValueAtTime(1.5, now);
        
        // Jet passes overhead: frequency rises then drops
        filter.frequency.setValueAtTime(200, now);
        filter.frequency.linearRampToValueAtTime(800, now + 0.8);
        filter.frequency.linearRampToValueAtTime(150, now + duration);

        const gain = this.ctx.createGain();
        // Volume envelopes
        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.25, now + 0.8);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start();
        noise.stop(now + duration);
    }
}

const synths = new AudioSynthController();

// ==========================================================================
// 2. 3D Projectiles and Visual Particle Systems
// ==========================================================================

class Particle3D {
    constructor(scene, position, color, size, velocity, gravity = 0, maxLife = 1.0) {
        this.scene = scene;
        this.velocity = velocity;
        this.gravity = gravity;
        this.maxLife = maxLife;
        this.life = maxLife;

        // Custom visual mesh
        const geom = new THREE.BoxGeometry(size, size, size);
        const mat = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 1.0
        });
        this.mesh = new THREE.Mesh(geom, mat);
        this.mesh.position.copy(position);
        
        this.scene.add(this.mesh);
    }

    update(dt) {
        this.life -= dt;
        this.mesh.position.addScaledVector(this.velocity, dt * 60);
        this.velocity.y -= this.gravity * dt;
        
        // Scale opacity down
        this.mesh.material.opacity = Math.max(0, this.life / this.maxLife);
        
        // Slight scale down
        const scaleRatio = this.life / this.maxLife;
        this.mesh.scale.set(scaleRatio, scaleRatio, scaleRatio);
    }

    destroy() {
        this.scene.remove(this.mesh);
        this.mesh.geometry.dispose();
        this.mesh.material.dispose();
    }
}

class Projectile3D {
    constructor(scene, position, direction, speed, color, damage, isPlayer, isMissile = false, lockedEnemy = null) {
        this.scene = scene;
        this.damage = isMissile ? 999 : damage; // MWT: 1-hit kill for missiles
        this.isPlayer = isPlayer;
        this.isMissile = isMissile;
        this.lockedEnemy = lockedEnemy;
        this.inactive = false;
        this.speed = speed;
        this.life = isMissile ? 5.0 : 3.0; // seconds

        this.velocity = direction.clone().normalize().multiplyScalar(speed);

        if (isMissile) {
            // Complex missile model group
            const group = new THREE.Group();
            
            // Missile body
            const bodyGeom = new THREE.CylinderGeometry(0.2, 0.2, 1.8, 8);
            bodyGeom.rotateX(Math.PI / 2);
            const bodyMat = new THREE.MeshStandardMaterial({ color: 0x5a6358, metalness: 0.6, roughness: 0.4 });
            const body = new THREE.Mesh(bodyGeom, bodyMat);
            group.add(body);
            
            // Red nose cone
            const noseGeom = new THREE.ConeGeometry(0.2, 0.6, 8);
            noseGeom.rotateX(Math.PI / 2);
            noseGeom.translate(0, 0, 1.2);
            const noseMat = new THREE.MeshBasicMaterial({ color: 0xff3333 });
            const nose = new THREE.Mesh(noseGeom, noseMat);
            group.add(nose);
            
            // Small fins
            const finGeom = new THREE.BoxGeometry(0.6, 0.05, 0.4);
            const finMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
            const fin1 = new THREE.Mesh(finGeom, finMat);
            fin1.position.set(0, 0, -0.6);
            group.add(fin1);
            
            const fin2 = fin1.clone();
            fin2.rotateZ(Math.PI / 2);
            group.add(fin2);

            // Tail flame
            const flameGeom = new THREE.CylinderGeometry(0.15, 0.03, 0.8, 6);
            flameGeom.rotateX(Math.PI / 2);
            flameGeom.translate(0, 0, -1.3);
            const flameMat = new THREE.MeshBasicMaterial({ color: 0xffa500 });
            this.flameMesh = new THREE.Mesh(flameGeom, flameMat);
            group.add(this.flameMesh);
            
            this.mesh = group;

            // MWT: Add orange dynamic light to missile
            this.light = new THREE.PointLight(0xff5500, 3.5, 25);
            this.light.position.set(0, 0, -1.5);
            this.mesh.add(this.light);
        } else {
            // Long, thin glowing bullet tracer
            const length = isPlayer ? 1.6 : 1.1;
            const radius = isPlayer ? 0.12 : 0.08;
            const geom = new THREE.CylinderGeometry(radius * 0.4, radius, length, 6);
            geom.rotateX(Math.PI / 2);
            const mat = new THREE.MeshBasicMaterial({ color: color });
            this.mesh = new THREE.Mesh(geom, mat);
        }
        
        this.mesh.position.copy(position);
        
        this.alignRotation();
        this.scene.add(this.mesh);
    }

    alignRotation() {
        const target = this.mesh.position.clone().add(this.velocity);
        this.mesh.lookAt(target);
    }

    update(dt, enemies, player, smokeClouds, particles) {
        this.life -= dt;
        if (this.life <= 0) {
            this.inactive = true;
            return;
        }

        // Homing missile logic
        if (this.isMissile && this.lockedEnemy && !this.lockedEnemy.dead) {
            const targetPos = this.lockedEnemy.mesh.position.clone();
            targetPos.y += 1.2;

            const desiredVel = targetPos.sub(this.mesh.position).normalize().multiplyScalar(this.speed);
            this.velocity.lerp(desiredVel, 0.09);
            this.alignRotation();

            // Rocket flame flickering
            if (this.flameMesh) {
                const scale = 0.85 + Math.random() * 0.3;
                this.flameMesh.scale.set(scale, scale, scale);
            }

            // Smoke trail particles
            if (Math.random() < 0.4) {
                particles.push(new Particle3D(
                    this.scene, 
                    this.mesh.position, 
                    0x8e8e8e, 
                    0.35, 
                    new THREE.Vector3((Math.random()-0.5)*0.15, (Math.random()-0.5)*0.15, (Math.random()-0.5)*0.15),
                    -0.015,
                    0.4 + Math.random() * 0.2
                ));
            }
        }

        this.mesh.position.addScaledVector(this.velocity, dt * 60);
    }

    destroy() {
        this.scene.remove(this.mesh);
        this.mesh.traverse(child => {
            if (child.geometry) child.geometry.dispose();
            if (child.material) child.material.dispose();
        });
    }
}

class SmokeCloud3D {
    constructor(scene, position, duration = 8.0) {
        this.scene = scene;
        this.position = position.clone();
        this.maxLife = duration;
        this.life = duration;
        this.radius = 16.0;

        // Group containing puff spheres
        this.group = new THREE.Group();
        this.group.position.copy(position);

        const sphereGeom = new THREE.SphereGeometry(this.radius * 0.6, 6, 6);
        const mat = new THREE.MeshBasicMaterial({
            color: 0x555c66,
            transparent: true,
            opacity: 0.28
        });

        // Assemble multiple random overlapping spheres
        for (let i = 0; i < 6; i++) {
            const mesh = new THREE.Mesh(sphereGeom, mat);
            mesh.position.set(
                (Math.random() - 0.5) * 8,
                (Math.random() - 0.2) * 3 + 1,
                (Math.random() - 0.5) * 8
            );
            this.group.add(mesh);
        }

        this.scene.add(this.group);
    }

    update(dt) {
        this.life -= dt;
        // Fade out
        const opacityRatio = Math.max(0, this.life / this.maxLife);
        this.group.children.forEach(mesh => {
            mesh.material.opacity = 0.28 * opacityRatio;
            // Expand slowly
            const scale = 1.0 + (1.0 - opacityRatio) * 0.3;
            mesh.scale.set(scale, scale, scale);
        });
    }

    destroy() {
        this.scene.remove(this.group);
        this.group.children.forEach(mesh => {
            mesh.geometry.dispose();
            mesh.material.dispose();
        });
    }
}

// ==========================================================================
// 3. Tank Base & Model Builder Helpers
// ==========================================================================

class Tank3D {
    constructor(scene, position, colorCamo = 0x2e3b2b) {
        this.scene = scene;
        this.dead = false;
        this.speed = 0;
        this.maxSpeed = 1.8;
        this.angle = 0;
        this.turretAngle = 0;
        this.barrelPitch = 0;
        this.radius = 3.5;
        this.color = colorCamo;
        
        this.health = 100;
        this.maxHealth = 100;
        this.shield = 0;

        this.lastShotTime = 0;
        this.shootDelay = 1.5; // seconds

        // Custom animation states
        this.wheels = [];
        this.antennas = [];
        this.barrelRecoil = 0;
        this.antennaTime = Math.random() * 100;

        this.buildMesh();
        this.mesh.position.copy(position);
        this.scene.add(this.mesh);
    }

    buildMesh() {
        this.mesh = new THREE.Group();
        this.wheels = [];
        this.antennas = [];

        // Camouflage texture generation helper
        const generateCamoTexture = (colorHex) => {
            const canvas = document.createElement('canvas');
            canvas.width = 128;
            canvas.height = 128;
            const ctx = canvas.getContext('2d');
            
            const mainColor = '#' + colorHex.toString(16).padStart(6, '0');
            ctx.fillStyle = mainColor;
            ctx.fillRect(0, 0, 128, 128);
            
            // Generate standard camo colors based on the base hex
            let c1Hex, c2Hex;
            if (colorHex === 0x3d4e33 || colorHex === 0x2e3b2b || colorHex === 0x5a6358) {
                // Green / Woodland camo
                c1Hex = 0x1e271a;
                c2Hex = 0x4d3b2b;
            } else if (colorHex === 0x8a7f5d || colorHex === 0x2b2e29) {
                // Sand / Desert camo or grey camo
                c1Hex = 0x4f4433;
                c2Hex = 0xad9e7a;
            } else {
                c1Hex = Math.floor(colorHex * 0.7);
                c2Hex = Math.floor(colorHex * 1.3) % 0xffffff;
            }
            
            const color1 = '#' + c1Hex.toString(16).padStart(6, '0');
            const color2 = '#' + c2Hex.toString(16).padStart(6, '0');
            const color3 = '#181b20'; // dark spots
            
            const colors = [color1, color2, color3];
            for (let i = 0; i < 16; i++) {
                ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
                ctx.beginPath();
                const x = Math.random() * 128;
                const y = Math.random() * 128;
                const rx = 12 + Math.random() * 18;
                const ry = 8 + Math.random() * 12;
                ctx.ellipse(x, y, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
                ctx.fill();
            }
            const tex = new THREE.CanvasTexture(canvas);
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(2, 2);
            return tex;
        };

        const camoTex = generateCamoTexture(this.color);
        
        // Materials setup (Improved MWT metallic look)
        const hullMat = new THREE.MeshStandardMaterial({
            map: camoTex,
            roughness: 0.42,
            metalness: 0.65
        });
        hullMat.userData = { origColor: 0xffffff };

        const trackMat = new THREE.MeshStandardMaterial({
            color: 0x181a20,
            roughness: 0.6,
            metalness: 0.4
        });
        trackMat.userData = { origColor: 0x181a20 };

        const wheelMat = new THREE.MeshStandardMaterial({
            color: 0x2e3440,
            roughness: 0.5,
            metalness: 0.55
        });
        wheelMat.userData = { origColor: 0x2e3440 };

        const barrelMat = new THREE.MeshStandardMaterial({
            color: 0x2d3139,
            roughness: 0.32,
            metalness: 0.8
        });
        barrelMat.userData = { origColor: 0x2d3139 };

        const glassMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
        glassMat.userData = { origColor: 0x00f0ff };

        // 1. Chassis Hull Group
        const chassis = new THREE.Group();
        
        // Main bottom plate
        const hullGeom = new THREE.BoxGeometry(4.2, 0.9, 5.8);
        const hull = new THREE.Mesh(hullGeom, hullMat);
        hull.position.y = 0.85;
        hull.castShadow = true;
        hull.receiveShadow = true;
        chassis.add(hull);

        // Front sloped glacis armor
        const glacisGeom = new THREE.BoxGeometry(4.2, 0.45, 1.8);
        const glacis = new THREE.Mesh(glacisGeom, hullMat);
        glacis.position.set(0, 1.05, 2.3);
        glacis.rotation.x = Math.PI / 8;
        glacis.castShadow = true;
        glacis.receiveShadow = true;
        chassis.add(glacis);

        // Side Skirts
        const skirtLGeom = new THREE.BoxGeometry(0.15, 0.8, 6.0);
        const skirtL = new THREE.Mesh(skirtLGeom, hullMat);
        skirtL.position.set(-2.2, 0.7, 0);
        skirtL.castShadow = true;
        skirtL.receiveShadow = true;
        chassis.add(skirtL);

        const skirtRGeom = new THREE.BoxGeometry(0.15, 0.8, 6.0);
        const skirtR = new THREE.Mesh(skirtRGeom, hullMat);
        skirtR.position.set(2.2, 0.7, 0);
        skirtR.castShadow = true;
        skirtR.receiveShadow = true;
        chassis.add(skirtR);

        // Exhaust grills at back
        const exhaustGeom = new THREE.BoxGeometry(1.6, 0.25, 0.5);
        const exhaust = new THREE.Mesh(exhaustGeom, trackMat);
        exhaust.position.set(0, 1.05, -2.8);
        exhaust.castShadow = true;
        chassis.add(exhaust);

        this.mesh.add(chassis);

        // 2. Tracks & road wheels
        const trackLGeom = new THREE.BoxGeometry(0.65, 0.8, 6.1);
        const trackLeft = new THREE.Mesh(trackLGeom, trackMat);
        trackLeft.position.set(-1.8, 0.45, 0);
        trackLeft.castShadow = true;
        trackLeft.receiveShadow = true;
        this.mesh.add(trackLeft);

        const trackRGeom = new THREE.BoxGeometry(0.65, 0.8, 6.1);
        const trackRight = new THREE.Mesh(trackRGeom, trackMat);
        trackRight.position.set(1.8, 0.45, 0);
        trackRight.castShadow = true;
        trackRight.receiveShadow = true;
        this.mesh.add(trackRight);

        // 6 road wheels on each side
        const wheelGeom = new THREE.CylinderGeometry(0.38, 0.38, 0.75, 10);
        wheelGeom.rotateZ(Math.PI / 2);
        
        for (let i = 0; i < 6; i++) {
            const zPos = -2.25 + i * 0.9;
            
            const wl = new THREE.Mesh(wheelGeom, wheelMat);
            wl.position.set(-1.8, 0.42, zPos);
            wl.castShadow = true;
            this.mesh.add(wl);
            this.wheels.push(wl);

            const wr = new THREE.Mesh(wheelGeom, wheelMat);
            wr.position.set(1.8, 0.42, zPos);
            wr.castShadow = true;
            this.mesh.add(wr);
            this.wheels.push(wr);
        }

        // 3. Turret Group
        this.turretGroup = new THREE.Group();
        this.turretGroup.position.set(0, 1.4, -0.4);

        const turretGeom = new THREE.BoxGeometry(3.0, 0.65, 3.8);
        const turretBody = new THREE.Mesh(turretGeom, hullMat);
        turretBody.position.y = 0.3;
        turretBody.castShadow = true;
        turretBody.receiveShadow = true;
        this.turretGroup.add(turretBody);

        // Abrams angled cheeks
        const cheekGeom = new THREE.BoxGeometry(0.8, 0.55, 2.0);
        
        const cheekL = new THREE.Mesh(cheekGeom, hullMat);
        cheekL.position.set(-1.1, 0.3, 0.8);
        cheekL.rotation.y = Math.PI / 16;
        cheekL.rotation.x = -Math.PI / 24;
        cheekL.castShadow = true;
        this.turretGroup.add(cheekL);

        const cheekR = new THREE.Mesh(cheekGeom, hullMat);
        cheekR.position.set(1.1, 0.3, 0.8);
        cheekR.rotation.y = -Math.PI / 16;
        cheekR.rotation.x = -Math.PI / 24;
        cheekR.castShadow = true;
        this.turretGroup.add(cheekR);

        // ERA tiles
        const eraGeom = new THREE.BoxGeometry(0.4, 0.12, 0.6);
        for (let j = 0; j < 3; j++) {
            const eraL = new THREE.Mesh(eraGeom, trackMat);
            eraL.position.set(-1.2, 0.5, 1.3 - j * 0.4);
            eraL.rotation.y = Math.PI / 8;
            eraL.castShadow = true;
            this.turretGroup.add(eraL);

            const eraR = new THREE.Mesh(eraGeom, trackMat);
            eraR.position.set(1.2, 0.5, 1.3 - j * 0.4);
            eraR.rotation.y = -Math.PI / 8;
            eraR.castShadow = true;
            this.turretGroup.add(eraR);
        }

        // Cupola
        const hatchGeom = new THREE.CylinderGeometry(0.42, 0.42, 0.25, 8);
        const hatch = new THREE.Mesh(hatchGeom, hullMat);
        hatch.position.set(-0.7, 0.65, -0.6);
        hatch.castShadow = true;
        this.turretGroup.add(hatch);

        const viewGeom = new THREE.BoxGeometry(0.2, 0.1, 0.2);
        const glass = new THREE.Mesh(viewGeom, glassMat);
        glass.position.set(-0.7, 0.72, -0.4);
        this.turretGroup.add(glass);

        // Coaxial MG
        const mgBaseGeom = new THREE.BoxGeometry(0.2, 0.2, 0.4);
        const mgBase = new THREE.Mesh(mgBaseGeom, barrelMat);
        mgBase.position.set(-0.7, 0.85, -0.3);
        
        const mgBarGeom = new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6);
        mgBarGeom.rotateX(Math.PI / 2);
        const mgBar = new THREE.Mesh(mgBarGeom, barrelMat);
        mgBar.position.set(-0.7, 0.9, 0.1);
        this.turretGroup.add(mgBase);
        this.turretGroup.add(mgBar);

        // Swaying antennas
        const antGeom = new THREE.CylinderGeometry(0.02, 0.01, 2.6, 4);
        antGeom.translate(0, 1.3, 0);
        
        const ant1 = new THREE.Mesh(antGeom, barrelMat);
        ant1.position.set(-1.0, 0.6, -1.5);
        ant1.castShadow = true;
        this.turretGroup.add(ant1);
        this.antennas.push(ant1);

        const ant2 = new THREE.Mesh(antGeom, barrelMat);
        ant2.position.set(1.0, 0.6, -1.5);
        ant2.castShadow = true;
        this.turretGroup.add(ant2);
        this.antennas.push(ant2);

        // 4. Barrel Pivot
        this.barrelPivot = new THREE.Group();
        this.barrelPivot.position.set(0, 0.3, 1.8);

        const barrelGeom = new THREE.CylinderGeometry(0.15, 0.15, 4.4, 8);
        barrelGeom.rotateX(Math.PI / 2);
        const barrel = new THREE.Mesh(barrelGeom, barrelMat);
        barrel.position.z = 1.8;
        barrel.castShadow = true;
        this.barrelPivot.add(barrel);

        const collarGeom = new THREE.CylinderGeometry(0.24, 0.24, 0.9, 8);
        collarGeom.rotateX(Math.PI / 2);
        
        const collar1 = new THREE.Mesh(collarGeom, barrelMat);
        collar1.position.z = 0.6;
        collar1.castShadow = true;
        this.barrelPivot.add(collar1);

        const collar2 = new THREE.Mesh(collarGeom, barrelMat);
        collar2.position.z = 2.4;
        collar2.castShadow = true;
        this.barrelPivot.add(collar2);

        const tipGeom = new THREE.CylinderGeometry(0.25, 0.25, 0.5, 8);
        tipGeom.rotateX(Math.PI / 2);
        const tip = new THREE.Mesh(tipGeom, barrelMat);
        tip.position.z = 3.95;
        tip.castShadow = true;
        this.barrelPivot.add(tip);

        this.turretGroup.add(this.barrelPivot);
        this.mesh.add(this.turretGroup);

        // 3D Floating Health Bar Group
        this.healthBarGroup = new THREE.Group();
        this.healthBarGroup.position.set(0, 3.2, 0);
        
        const bgGeom = new THREE.PlaneGeometry(3.0, 0.22);
        const bgMat = new THREE.MeshBasicMaterial({ color: 0x990000, side: THREE.DoubleSide });
        const barBg = new THREE.Mesh(bgGeom, bgMat);
        this.healthBarGroup.add(barBg);
        
        const fgGeom = new THREE.PlaneGeometry(3.0, 0.22);
        fgGeom.translate(1.5, 0, 0); // pivot left
        const fgMat = new THREE.MeshBasicMaterial({ color: 0x00ff66, side: THREE.DoubleSide });
        this.healthBarFg = new THREE.Mesh(fgGeom, fgMat);
        this.healthBarFg.position.set(-1.5, 0, 0.01);
        this.healthBarGroup.add(this.healthBarFg);
        
        this.mesh.add(this.healthBarGroup);
    }

    takeDamage(amount) {
        if (this.dead) return;
        
        if (this.shield > 0) {
            this.shield -= amount;
            if (this.shield < 0) {
                this.health += this.shield;
                this.shield = 0;
            }
        } else {
            this.health -= amount;
        }

        if (this.healthBarFg) {
            const pct = Math.max(0, this.health / this.maxHealth);
            this.healthBarFg.scale.x = pct;
        }

        if (this.health <= 0) {
            this.health = 0;
            this.dead = true;
        }
    }

    updatePhysics(dt) {
        if (this.dead) return;

        // 1. Wheel rotation
        const speedRatio = this.speed / this.maxSpeed;
        const turnRatio = this.turnSpeedRatio || 0;
        this.wheels.forEach(wheel => {
            const sideMult = wheel.position.x > 0 ? -1 : 1;
            // Add turn ratio to speed ratio so wheels spin opposite ways when turning on spot
            wheel.rotation.x += (speedRatio + (turnRatio * sideMult)) * dt * 8.0;
        });

        // 2. Antenna sway
        this.antennaTime += dt * 15.0;
        const swayAngle = Math.sin(this.antennaTime) * 0.05 * Math.max(0.2, Math.abs(speedRatio));
        this.antennas.forEach(ant => {
            ant.rotation.x = swayAngle;
            ant.rotation.z = Math.cos(this.antennaTime) * 0.03 * Math.max(0.2, Math.abs(speedRatio));
        });

        // 3. Barrel recoil decay
        if (this.barrelRecoil > 0) {
            this.barrelRecoil -= dt * 5.0;
            if (this.barrelRecoil < 0) this.barrelRecoil = 0;
            this.barrelPivot.position.z = 1.8 - this.barrelRecoil * 1.0;
        }
    }
}

class PlayerTank3D extends Tank3D {
    constructor(scene, position, type) {
        let color = 0x3d4e33; // Default Abrams Greenish-brown
        if (type === 't90') color = 0x2b2e29; // T-90 Charcoal Grey
        else if (type === 'leopard') color = 0x5a6358; // Leopard Slate Green

        super(scene, position, color);
        this.type = type;

        // Realistic scaled-down speeds (satisfying "it shouldn't move too fast")
        if (type === 't90') {
            this.maxSpeed = 1.05;
            this.health = 90;
            this.maxHealth = 90;
            this.shootDelay = 1.25;
            this.addShtoraRedEyes();
        } else if (type === 'leopard') {
            this.maxSpeed = 1.25;
            this.health = 80;
            this.maxHealth = 80;
            this.shootDelay = 0.95;
        } else { // m1a2 (abrams)
            this.maxSpeed = 0.9;
            this.health = 120;
            this.maxHealth = 120;
            this.shootDelay = 1.6;
        }

        this.addHeadlights();

        this.smokeCount = 3;
        this.activeWeapon = 'shells';
        this.shieldActive = 0;
    }

    addHeadlights() {
        // Spotlight headlights on turret (no shadows for performance lag fix)
        const leftLight = new THREE.SpotLight(0xffffff, 4.0, 150, Math.PI / 6, 0.5, 1.0);
        leftLight.position.set(-1.0, 0.4, 1.5);
        leftLight.castShadow = false;
        
        const leftTarget = new THREE.Object3D();
        leftTarget.position.set(-1.0, 0.4, 15.0);
        leftLight.target = leftTarget;
        
        this.turretGroup.add(leftLight);
        this.turretGroup.add(leftTarget);
        
        const rightLight = new THREE.SpotLight(0xffffff, 4.0, 150, Math.PI / 6, 0.5, 1.0);
        rightLight.position.set(1.0, 0.4, 1.5);
        rightLight.castShadow = false;
        
        const rightTarget = new THREE.Object3D();
        rightTarget.position.set(1.0, 0.4, 15.0);
        rightLight.target = rightTarget;
        
        this.turretGroup.add(rightLight);
        this.turretGroup.add(rightTarget);

        const lensGeom = new THREE.CylinderGeometry(0.15, 0.15, 0.2, 8);
        lensGeom.rotateX(Math.PI / 2);
        const lensMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        
        const lensL = new THREE.Mesh(lensGeom, lensMat);
        lensL.position.set(-1.0, 0.4, 1.5);
        this.turretGroup.add(lensL);
        
        const lensR = new THREE.Mesh(lensGeom, lensMat);
        lensR.position.set(1.0, 0.4, 1.5);
        this.turretGroup.add(lensR);
    }

    addShtoraRedEyes() {
        const eyeGeom = new THREE.CylinderGeometry(0.15, 0.15, 0.1, 8);
        eyeGeom.rotateX(Math.PI / 2);
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff3300 });

        const eyeL = new THREE.Mesh(eyeGeom, eyeMat);
        eyeL.position.set(-0.8, 0.35, 1.9);
        this.turretGroup.add(eyeL);

        const eyeR = new THREE.Mesh(eyeGeom, eyeMat);
        eyeR.position.set(0.8, 0.35, 1.9);
        this.turretGroup.add(eyeR);

        const redLightL = new THREE.PointLight(0xff3300, 2.5, 6);
        redLightL.position.set(-0.8, 0.35, 2.0);
        this.turretGroup.add(redLightL);

        const redLightR = new THREE.PointLight(0xff3300, 2.5, 6);
        redLightR.position.set(0.8, 0.35, 2.0);
        this.turretGroup.add(redLightR);
    }

    updateControls(keys, cameraYaw, cameraPitch, dt) {
        if (this.dead) return;

        let isDriving = false;
        const accel = 0.03 * dt * 60;
        const friction = Math.pow(0.88, dt * 60);

        if (keys['w'] || keys['arrowup']) {
            this.speed = Math.min(this.maxSpeed, this.speed + accel);
            isDriving = true;
        } else if (keys['s'] || keys['arrowdown']) {
            this.speed = Math.max(-this.maxSpeed * 0.6, this.speed - accel);
            isDriving = true;
        } else {
            this.speed *= friction;
        }

        // MWT: Tank chassis smoothly rotates to align with camera look direction
        let angleDiff = cameraYaw - this.angle;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;

        const chassisTurnSpeed = 0.025 * dt * 60;
        const turnStep = Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), chassisTurnSpeed);
        this.angle += turnStep;
        this.turnSpeedRatio = turnStep / chassisTurnSpeed; // -1 to 1

        const moveStep = this.speed * dt * 60;
        this.mesh.position.x += Math.sin(this.angle) * moveStep;
        this.mesh.position.z += Math.cos(this.angle) * moveStep;
        
        this.mesh.rotation.y = this.angle;

        // MWT: Turret matches camera yaw (relative to tank body)
        let relativeAngle = cameraYaw - this.angle;
        while (relativeAngle < -Math.PI) relativeAngle += Math.PI * 2;
        while (relativeAngle > Math.PI) relativeAngle -= Math.PI * 2;

        this.turretAngle += (relativeAngle - this.turretAngle) * 0.12 * dt * 60;
        this.turretGroup.rotation.y = this.turretAngle;

        // MWT: Barrel pitch matches camera pitch
        this.barrelPitch += (cameraPitch - this.barrelPitch) * 0.12 * dt * 60;
        this.barrelPivot.rotation.x = Math.max(-0.25, Math.min(0.5, this.barrelPitch));

        if (this.shieldActive > 0) {
            this.shieldActive -= dt;
            this.shield = Math.ceil((this.shieldActive / 6.0) * 100);
            if (this.shieldActive <= 0) {
                this.shield = 0;
            }
        }

        this.updatePhysics(dt);
    }
}

class EnemyTank3D extends Tank3D {
    constructor(scene, position, type) {
        let color = 0x5a6358;
        if (type === 'spg') color = 0x8a7f5d;

        super(scene, position, color);
        this.type = type;

        switch(type) {
            case 'mbt':
                this.health = 50;
                this.maxHealth = 50;
                this.maxSpeed = 0.45; // Down from 1.0
                this.shootDelay = 2.0;
                this.radius = 3.6;
                break;
            case 'spg':
                this.health = 40;
                this.maxHealth = 40;
                this.maxSpeed = 0.28; // Down from 0.6
                this.shootDelay = 4.0;
                this.radius = 3.4;
                break;
        }

        this.patrolTimer = 0;
        this.targetDirection = new THREE.Vector3(1, 0, 0);

        // ATGM Target Marker
        const markerGeom = new THREE.RingGeometry(2.5, 3.0, 4);
        const markerMat = new THREE.MeshBasicMaterial({ color: 0xff3333, side: THREE.DoubleSide, transparent: true, opacity: 0.8 });
        this.targetMarker = new THREE.Mesh(markerGeom, markerMat);
        this.targetMarker.position.set(0, 4.0, 0);
        this.targetMarker.visible = false;
        this.mesh.add(this.targetMarker);
    }

    updateAI(playerPos, allies, walls, smokeClouds, dt) {
        if (this.dead) return;

        let isPlayerHidden = false;
        for (let cloud of smokeClouds) {
            const distSq = playerPos.distanceToSquared(cloud.position);
            if (distSq < (cloud.radius * 1.1)**2) {
                isPlayerHidden = true;
                break;
            }
        }

        // Target closest threat (Player or Allies)
        let targetPos = playerPos.clone();
        let targetHidden = isPlayerHidden;
        let minDist = this.mesh.position.distanceTo(playerPos);

        for (let ally of allies) {
            if (ally.dead) continue;
            const dist = this.mesh.position.distanceTo(ally.mesh.position);
            if (dist < minDist) {
                minDist = dist;
                targetPos.copy(ally.mesh.position);
                targetHidden = false; // Allies aren't hidden by player smoke
            }
        }

        this.patrolTimer -= dt;
        if (this.patrolTimer <= 0) {
            if (minDist < 180 && !targetHidden) {
                this.targetDirection.copy(targetPos).sub(this.mesh.position).normalize();
                this.patrolTimer = 1.0 + Math.random() * 2.0;
            } else {
                const randAngle = Math.random() * Math.PI * 2;
                this.targetDirection.set(Math.sin(randAngle), 0, Math.cos(randAngle)).normalize();
                this.patrolTimer = 3.0 + Math.random() * 3.0;
            }
        }

        const targetAngle = Math.atan2(this.targetDirection.x, this.targetDirection.z);
        let diff = targetAngle - this.angle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        this.angle += diff * 0.05 * dt * 60;
        this.mesh.rotation.y = this.angle;

        this.speed = this.maxSpeed * 0.5;
        const moveStep = this.speed * dt * 60;
        this.mesh.position.x += Math.sin(this.angle) * moveStep;
        this.mesh.position.z += Math.cos(this.angle) * moveStep;

        if (!targetHidden && minDist < 200) {
            const diffVec = targetPos.clone().sub(this.mesh.position);
            const targetTurretWorldAngle = Math.atan2(diffVec.x, diffVec.z);
            let relativeAngle = targetTurretWorldAngle - this.angle;
            while (relativeAngle < -Math.PI) relativeAngle += Math.PI * 2;
            while (relativeAngle > Math.PI) relativeAngle -= Math.PI * 2;
            
            this.turretAngle += (relativeAngle - this.turretAngle) * 0.08 * dt * 60;
            this.turretGroup.rotation.y = this.turretAngle;

            const horiz = Math.sqrt(diffVec.x**2 + diffVec.z**2);
            const pitchAdjust = (this.type === 'spg') ? 0.35 : 0;
            const targetPitch = Math.atan2(targetPos.y + 1.0 - (this.mesh.position.y + 1.4), horiz) + pitchAdjust;
            this.barrelPitch += (targetPitch - this.barrelPitch) * 0.08 * dt * 60;
            this.barrelPivot.rotation.x = Math.max(-0.2, Math.min(0.6, this.barrelPitch));
        }

        this.updatePhysics(dt);
    }
}

class AllyTank3D extends Tank3D {
    constructor(scene, position) {
        super(scene, position, 0x4f6b58); // Allies camo
        this.maxSpeed = 0.65;
        this.health = 80;
        this.maxHealth = 80;
        this.shootDelay = 2.5;
        this.radius = 3.6;
        
        this.targetEnemy = null;
        this.patrolTimer = 0;
        this.targetDirection = new THREE.Vector3(1, 0, 0);
    }
    
    updateAI(enemies, walls, smokeClouds, dt) {
        if (this.dead) return;
        
        let closestEnemy = null;
        let minDist = 300;
        for (let enemy of enemies) {
            if (enemy.dead) continue;
            const dist = this.mesh.position.distanceTo(enemy.mesh.position);
            if (dist < minDist) {
                minDist = dist;
                closestEnemy = enemy;
            }
        }
        
        this.targetEnemy = closestEnemy;
        
        this.patrolTimer -= dt;
        if (this.patrolTimer <= 0) {
            if (closestEnemy) {
                this.targetDirection.copy(closestEnemy.mesh.position).sub(this.mesh.position).normalize();
                this.patrolTimer = 1.0 + Math.random() * 2.0;
            } else {
                const randAngle = Math.random() * Math.PI * 2;
                this.targetDirection.set(Math.sin(randAngle), 0, Math.cos(randAngle)).normalize();
                this.patrolTimer = 3.0 + Math.random() * 3.0;
            }
        }
        
        const targetAngle = Math.atan2(this.targetDirection.x, this.targetDirection.z);
        let diff = targetAngle - this.angle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        this.angle += diff * 0.05 * dt * 60;
        this.mesh.rotation.y = this.angle;
        
        if (minDist > 30) {
            this.speed = this.maxSpeed * 0.65;
        } else {
            this.speed *= 0.8;
        }
        
        const moveStep = this.speed * dt * 60;
        this.mesh.position.x += Math.sin(this.angle) * moveStep;
        this.mesh.position.z += Math.cos(this.angle) * moveStep;
        
        if (closestEnemy && minDist < 150) {
            const diffVec = closestEnemy.mesh.position.clone().sub(this.mesh.position);
            const targetTurretWorldAngle = Math.atan2(diffVec.x, diffVec.z);
            let relativeAngle = targetTurretWorldAngle - this.angle;
            while (relativeAngle < -Math.PI) relativeAngle += Math.PI * 2;
            while (relativeAngle > Math.PI) relativeAngle -= Math.PI * 2;
            
            this.turretAngle += (relativeAngle - this.turretAngle) * 0.08 * dt * 60;
            this.turretGroup.rotation.y = this.turretAngle;
            
            const horiz = Math.sqrt(diffVec.x**2 + diffVec.z**2);
            const targetPitch = Math.atan2(closestEnemy.mesh.position.y + 1.0 - (this.mesh.position.y + 1.4), horiz);
            this.barrelPitch += (targetPitch - this.barrelPitch) * 0.08 * dt * 60;
            this.barrelPivot.rotation.x = Math.max(-0.2, Math.min(0.6, this.barrelPitch));
        }
        
        this.updatePhysics(dt);
    }
}

class AirstrikeBomber3D {
    constructor(scene, targetPosition) {
        this.scene = scene;
        this.target = targetPosition.clone();
        this.speed = 6.0;
        this.height = 45;
        this.spawnDistance = 250;
        this.life = 4.0;
        this.inactive = false;
        this.bombsDropped = false;

        // Assemble 3D jet bomber model (F-35 styling)
        this.mesh = new THREE.Group();
        
        // Fuselage
        const fuseGeom = new THREE.BoxGeometry(2.0, 1.2, 8.0);
        const fuseMat = new THREE.MeshLambertMaterial({ color: 0x4f5866 });
        const fuse = new THREE.Mesh(fuseGeom, fuseMat);
        this.mesh.add(fuse);

        // Wings
        const wingGeom = new THREE.BoxGeometry(9.0, 0.15, 3.0);
        const wing = new THREE.Mesh(wingGeom, fuseMat);
        wing.position.set(0, 0, -1.0);
        this.mesh.add(wing);

        // Cockpit
        const cockGeom = new THREE.BoxGeometry(0.9, 0.7, 1.8);
        const cockMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
        const cockpit = new THREE.Mesh(cockGeom, cockMat);
        cockpit.position.set(0, 0.6, 2.0);
        this.mesh.add(cockpit);

        // Position spawn far away, flying towards target
        this.spawnPos = this.target.clone().add(new THREE.Vector3(0, this.height, -this.spawnDistance));
        this.mesh.position.copy(this.spawnPos);

        // Align facing direction forward (Z+)
        this.mesh.lookAt(this.target.clone().add(new THREE.Vector3(0, this.height, 0)));

        this.scene.add(this.mesh);
    }

    update(dt, projectiles, particles) {
        this.life -= dt;
        if (this.life <= 0) {
            this.inactive = true;
            return;
        }

        // Fly forward along local Z
        this.mesh.translateZ(this.speed);

        // Trigger vertical rocket drop when closest to target on ground Z
        const distanceToTargetZ = this.mesh.position.z - this.target.z;
        if (!this.bombsDropped && Math.abs(distanceToTargetZ) < 50) {
            this.bombsDropped = true;
            synths.playMissileLaunch();

            // Release 3 vertical dropping missile bombs
            for (let i = -1; i <= 1; i++) {
                const dropPos = this.mesh.position.clone();
                dropPos.x += i * 6;
                // Target slightly offset on ground
                const targetPoint = this.target.clone();
                targetPoint.x += i * 14;

                const directionVec = new THREE.Vector3(0, -1.0, 0.05).normalize();
                
                projectiles.push(new Projectile3D(
                    this.scene,
                    dropPos,
                    directionVec,
                    3.8,
                    0xff3333,
                    150,
                    true,
                    true,
                    { mesh: { position: targetPoint }, dead: false } // Force lock onto coordinates
                ));
            }
        }
    }

    destroy() {
        this.scene.remove(this.mesh);
        this.mesh.children.forEach(c => {
            c.geometry.dispose();
            c.material.dispose();
        });
    }
}

// ==========================================================================
// 4. Game Main 3D Simulation Loop Engine
// ==========================================================================

class Game3D {
    constructor() {
        this.state = 'MENU';
        this.difficulty = 'easy';
        this.vehicleType = 'abrams';

        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('mwt_high_score')) || 0;
        this.wave = 1;
        this.killCount = 0;

        // Input
        this.keys = {};
        this.mousePos = new THREE.Vector2();
        this.raycaster = new THREE.Raycaster();
        this.groundTarget = new THREE.Vector3();

        // 3D Scene Properties
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.terrainChunks = [];
        this.terrainMaterial = null;
        
        this.player = null;
        this.enemies = [];
        this.projectiles = [];
        this.particles = [];
        this.smokeClouds = [];
        this.bombers = [];
        this.walls = [];
        
        // UAV Drone states
        this.droneActive = false;
        this.dronePos = new THREE.Vector3();
        this.droneCooldown = 0; // ms
        this.airstrikeCooldown = 0; // ms
        
        // Shaders/Filters toggles
        this.thermalView = false;
        this.cameraShake = 0;
        
        this.cinematicLingerTimer = 0;
        this.cinematicLingerPos = new THREE.Vector3();

        this.lastTime = 0;
        this.isWaveActive = false;
        this.spawnTimer = 0;
        this.enemiesRemainingToSpawn = 0;
        this.allies = [];
        this.isAiming = false;
        this.leftMouseDown = false;
        this.activeMissileCam = null;
        this.cameraYaw = 0;
        this.cameraPitch = 0.2;
        this.isPointerLocked = false;
        this.atgmSelectActive = false;

        this.initThree();
        this.initDOM();
    }

    initThree() {
        const container = document.getElementById('canvas3d-container');
        const width = window.innerWidth;
        const height = window.innerHeight;

        try {
            // 1. Scene & Warm Desert Fog (matching MWT style horizon)
            this.scene = new THREE.Scene();
            const fogColor = 0xbca07a;
            this.scene.background = new THREE.Color(fogColor);
            this.scene.fog = new THREE.FogExp2(fogColor, 0.0055);

            // 2. Camera Setup
            this.camera = new THREE.PerspectiveCamera(50, width / height, 0.2, 800);

            // 3. WebGL Renderer
            this.renderer = new THREE.WebGLRenderer({ antialias: true });
            this.renderer.setSize(width, height);
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap; // Revert to PCFSoft for performance lag fix
            container.appendChild(this.renderer.domElement);

            // Responsive Window Resize Handler
            window.addEventListener('resize', () => {
                if (this.camera && this.renderer) {
                    const w = window.innerWidth;
                    const h = window.innerHeight;
                    this.camera.aspect = w / h;
                    this.camera.updateProjectionMatrix();
                    this.renderer.setSize(w, h);
                }
            });

            // 4. Sky dome with vertical color gradient (dusk orange to deep twilight blue)
            const skyGeom = new THREE.SphereGeometry(380, 32, 15, 0, Math.PI * 2, 0, Math.PI / 2);
            const skyCanvas = document.createElement('canvas');
            skyCanvas.width = 2;
            skyCanvas.height = 512;
            const skyCtx = skyCanvas.getContext('2d');
            const grad = skyCtx.createLinearGradient(0, 0, 0, 512);
            grad.addColorStop(0, '#10254c'); // Deep twilight sky blue at zenith
            grad.addColorStop(0.5, '#4b6b94'); // Slate blue
            grad.addColorStop(0.8, '#bca07a'); // Warm sand/orange color at horizon
            grad.addColorStop(1.0, '#d2b99b'); // Pale sand base
            skyCtx.fillStyle = grad;
            skyCtx.fillRect(0, 0, 2, 512);
            
            const skyTex = new THREE.CanvasTexture(skyCanvas);
            const skyMat = new THREE.MeshBasicMaterial({
                map: skyTex,
                side: THREE.BackSide,
                depthWrite: false
            });
            const skyDome = new THREE.Mesh(skyGeom, skyMat);
            this.scene.add(skyDome);

            // 5. Ambient Hemisphere Light & Sun Directional Light
            const ambient = new THREE.HemisphereLight(0x94b3e6, 0x5c4c38, 0.9); // Sky blue, ground brown
            this.scene.add(ambient);

            this.sun = new THREE.DirectionalLight(0xfff3e0, 1.8);
            this.sun.position.set(120, 180, 80);
            this.sun.castShadow = true;
            this.sun.shadow.mapSize.width = 2048; // Optimize lag
            this.sun.shadow.mapSize.height = 2048;
            this.sun.shadow.camera.near = 0.5;
            this.sun.shadow.camera.far = 500;
            const d = 160;
            this.sun.shadow.camera.left = -d;
            this.sun.shadow.camera.right = d;
            this.sun.shadow.camera.top = d;
            this.sun.shadow.camera.bottom = -d;
            this.sun.shadow.bias = -0.0005; // Revert shadow bias for stability
            this.scene.add(this.sun);

            // Generate desert noise sand texture dynamically
            const terrainCanvas = document.createElement('canvas');
            terrainCanvas.width = 256;
            terrainCanvas.height = 256;
            const tCtx = terrainCanvas.getContext('2d');
            tCtx.fillStyle = '#9b805d';
            tCtx.fillRect(0, 0, 256, 256);
            for (let i = 0; i < 6000; i++) {
                const x = Math.random() * 256;
                const y = Math.random() * 256;
                const size = Math.random() * 2 + 1;
                const shade = Math.floor(Math.random() * 30) - 15;
                tCtx.fillStyle = `rgb(${155 + shade},${128 + shade},${93 + shade})`;
                tCtx.fillRect(x, y, size, size);
            }
            const terrainTex = new THREE.CanvasTexture(terrainCanvas);
            terrainTex.wrapS = THREE.RepeatWrapping;
            terrainTex.wrapT = THREE.RepeatWrapping;
            terrainTex.repeat.set(8, 8); // Scaled for chunk size

            this.terrainMaterial = new THREE.MeshStandardMaterial({
                map: terrainTex,
                roughness: 0.9,
                metalness: 0.15,
                flatShading: true
            });

            // 6. Partitioned 3D Terrain Chunks (4x4 Grid for PC performance culling)
            this.terrainChunks = [];
            const chunkSize = 100;
            const segments = 15;
            
            for (let row = 0; row < 4; row++) {
                for (let col = 0; col < 4; col++) {
                    const cx = -150 + col * chunkSize;
                    const cz = -150 + row * chunkSize;
                    
                    const chunkGeom = new THREE.PlaneGeometry(chunkSize, chunkSize, segments, segments);
                    chunkGeom.rotateX(-Math.PI / 2);
                    
                    const posAttr = chunkGeom.attributes.position;
                    for (let i = 0; i < posAttr.count; i++) {
                        const localX = posAttr.getX(i);
                        const localZ = posAttr.getZ(i);
                        
                        const px = localX + cx;
                        const pz = localZ + cz;
                        const py = Math.sin(px * 0.05) * Math.cos(pz * 0.05) * 1.8 + Math.sin(px * 0.015) * 4.0;
                        
                        posAttr.setY(i, py);
                    }
                    chunkGeom.computeVertexNormals();
                    
                    const chunkMesh = new THREE.Mesh(chunkGeom, this.terrainMaterial);
                    chunkMesh.position.set(cx, 0, cz);
                    chunkMesh.receiveShadow = true;
                    
                    this.scene.add(chunkMesh);
                    this.terrainChunks.push(chunkMesh);
                }
            }
        } catch (e) {
            console.error("WebGL initialization failed", e);
            setTimeout(() => {
                const menuBox = document.querySelector('.menu-box');
                if (menuBox) {
                    menuBox.innerHTML = `
                        <h1 class="screen-title neon-red">HARDWARE ACCELERATION REQUIRED</h1>
                        <p class="game-subtitle" style="margin-bottom: 20px;">WebGL is not supported or is disabled on your device.</p>
                        <div class="stats-panel" style="font-family: var(--font-body); font-size: 0.85rem; line-height: 1.5; color: var(--text-hud); margin-bottom: 20px;">
                            To run this 3D simulator, WebGL hardware acceleration must be enabled in your browser settings.<br><br>
                            <strong>How to fix:</strong><br>
                            1. Open browser settings.<br>
                            2. Search for "hardware acceleration" and turn it ON.<br>
                            3. Restart your browser and reload this page.
                        </div>
                        <p class="desc" style="font-size: 0.75rem; color: #ff3333;">Error: ${e.message}</p>
                    `;
                }
            }, 100);
        }
    }

    initDOM() {
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('restart-btn').addEventListener('click', () => this.startGame());
        document.getElementById('resume-btn').addEventListener('click', () => this.resumeGame());
        document.getElementById('quit-btn').addEventListener('click', () => this.quitToMenu());
        
        // Add listener for pause screen quit button
        const pauseQuitBtn = document.getElementById('pause-quit-btn');
        if (pauseQuitBtn) {
            pauseQuitBtn.addEventListener('click', () => this.quitToMenu());
        }

        // Vehicle choice cards
        const cards = document.querySelectorAll('.vehicle-card');
        cards.forEach(c => {
            c.addEventListener('click', (e) => {
                cards.forEach(x => x.classList.remove('active'));
                const targetCard = e.currentTarget;
                targetCard.classList.add('active');
                this.vehicleType = targetCard.getAttribute('data-vehicle');
            });
        });

        // Difficulty toggles
        const diffBtns = document.querySelectorAll('.difficulty-btn');
        diffBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                diffBtns.forEach(x => x.classList.remove('active'));
                e.target.classList.add('active');
                this.difficulty = e.target.getAttribute('data-difficulty');
            });
        });

        // Weapon selection via clicking
        const weaponItems = document.querySelectorAll('.weapon-item');
        weaponItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const parent = e.target.closest('.weapon-panel') || e.target.parentElement;
                const shells = document.getElementById('wep-shells');
                const missiles = document.getElementById('wep-missiles');
                const mg = document.getElementById('wep-mg');
                
                if (e.target === shells || e.target.closest('#wep-shells')) {
                    this.selectWeapon('shells');
                } else if (e.target === missiles || e.target.closest('#wep-missiles')) {
                    this.selectWeapon('atgm');
                } else if (e.target === mg || e.target.closest('#wep-mg')) {
                    this.selectWeapon('mg');
                }
            });
        });

        // Sound volume control
        const soundBtn = document.getElementById('sound-toggle');
        soundBtn.addEventListener('click', () => {
            const active = soundBtn.textContent === 'ACTIVE';
            soundBtn.textContent = active ? 'MUTED' : 'ACTIVE';
            soundBtn.className = active ? 'toggle-btn' : 'toggle-btn active';
            synths.enabled = !active;
            if (active) synths.stopEngine();
            else if (this.state === 'PLAYING') synths.startEngine();
        });

        // Event listeners for inputs
        window.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            this.keys[key] = true;
            if (e.key === 'ArrowUp') this.keys['arrowup'] = true;
            if (e.key === 'ArrowDown') this.keys['arrowdown'] = true;
            if (e.key === 'ArrowLeft') this.keys['arrowleft'] = true;
            if (e.key === 'ArrowRight') this.keys['arrowright'] = true;

            // Esc/Pause trigger
            if (e.key === 'Escape' || key === 'p') {
                if (this.state === 'PLAYING') this.pauseGame();
                else if (this.state === 'PAUSED') this.resumeGame();
            }

            // Keyboard Abilities triggers
            if (this.state === 'PLAYING') {
                if (key === '1') this.selectWeapon('shells');
                if (key === '2') this.selectWeapon('atgm');
                if (key === '3') this.selectWeapon('mg');
                
                if (key === 'q') this.toggleATGMSelectMode();
                if (key === 'v') this.toggleUAVDrone();
                if (key === 'f') this.callAirstrike();
                if (key === 'g') this.deploySmoke();
                if (key === 'c') this.toggleThermalOptics();
            }
        });

        window.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();
            this.keys[key] = false;
            if (e.key === 'ArrowUp') this.keys['arrowup'] = false;
            if (e.key === 'ArrowDown') this.keys['arrowdown'] = false;
            if (e.key === 'ArrowLeft') this.keys['arrowleft'] = false;
            if (e.key === 'ArrowRight') this.keys['arrowright'] = false;
        });

        // Track mouse coords projected in 3D scene
        const canvasElement = this.renderer.domElement;
        canvasElement.addEventListener('mousemove', (e) => {
            const rect = canvasElement.getBoundingClientRect();
            this.mousePos.x = ((e.clientX - rect.left) / canvasElement.width) * 2 - 1;
            this.mousePos.y = -((e.clientY - rect.top) / canvasElement.height) * 2 + 1;
        });

        // Request Pointer Lock on canvas click
        canvasElement.addEventListener('click', () => {
            if (this.state === 'PLAYING') {
                canvasElement.requestPointerLock();
            }
        });

        document.addEventListener('pointerlockchange', () => {
            this.isPointerLocked = (document.pointerLockElement === canvasElement);
        });

        // Update Yaw & Pitch relative to mouse movement
        window.addEventListener('mousemove', (e) => {
            if (this.state === 'PLAYING' && this.isPointerLocked) {
                this.cameraYaw -= e.movementX * 0.0025;
                this.cameraPitch = Math.max(-0.25, Math.min(0.65, this.cameraPitch + e.movementY * 0.0025));
            }
        });

        // Continuous firing support
        canvasElement.addEventListener('mouseup', (e) => {
            if (e.button === 0) this.leftMouseDown = false;
        });

        canvasElement.addEventListener('mousedown', (e) => {
            if (this.state !== 'PLAYING' || this.player.dead) return;
            if (e.button === 0) { // Left-click: Shoot active weapon
                this.leftMouseDown = true;
                if (this.droneActive) {
                    this.dronePos.copy(this.groundTarget);
                    this.spawnExplosionParticles(this.dronePos, 0x00f0ff, 10, 2);
                    synths.playLockonBeep(true);
                } else if (this.atgmSelectActive) {
                    // MWT Q-Key targeting click
                    let targetEnemy = this.getClosestLockedEnemy();
                    
                    if (!targetEnemy) {
                        const screenCenter = new THREE.Vector2(0, 0);
                        this.raycaster.setFromCamera(screenCenter, this.camera);
                        const intersects = this.raycaster.intersectObjects(this.enemies.map(en => en.mesh), true);
                        if (intersects.length > 0) {
                            targetEnemy = this.getEnemyFromMesh(intersects[0].object);
                        }
                    }

                    if (targetEnemy) {
                        this.playerFireATGM(targetEnemy);
                        this.atgmSelectActive = false;
                        document.getElementById('atgm-select-overlay').classList.add('hidden');
                    }
                } else {
                    if (this.player.activeWeapon === 'shells') {
                        this.playerFireMain();
                    } else if (this.player.activeWeapon === 'atgm') {
                        this.playerFireATGM();
                    }
                }
            } else if (e.button === 2) { // Right-click: Scope zoom / Aim toggle (MWT poylash)
                this.isAiming = !this.isAiming;
                const scopeOverlay = document.getElementById('sniper-scope');
                if (this.isAiming) {
                    scopeOverlay.classList.remove('hidden');
                    this.camera.fov = 18;
                    this.camera.updateProjectionMatrix();
                } else {
                    scopeOverlay.classList.add('hidden');
                    this.camera.fov = 50;
                    this.camera.updateProjectionMatrix();
                }
            }
        });

        // Block context right-click menu popping
        canvasElement.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    startGame() {
        synths.init();
        
        // Reset counters
        this.score = 0;
        this.wave = 1;
        this.killCount = 0;
        this.droneCooldown = 0;
        this.airstrikeCooldown = 0;
        
        this.clear3DSceneEntities();

        // Spawn player at coordinates
        this.player = new PlayerTank3D(this.scene, new THREE.Vector3(0, 0, 0), this.vehicleType);
        
        // Spawn 4 Allies for 5 vs 5 Team Battle (MWT)
        this.allies = [];
        const allyOffsets = [
            new THREE.Vector3(-18, 0, -10),
            new THREE.Vector3(18, 0, -10),
            new THREE.Vector3(-30, 0, -22),
            new THREE.Vector3(30, 0, -22)
        ];
        
        allyOffsets.forEach((offset) => {
            const pos = this.player.mesh.position.clone().add(offset);
            pos.y = this.getTerrainHeight(pos.x, pos.z);
            const ally = new AllyTank3D(this.scene, pos);
            this.allies.push(ally);
        });

        // Reset Scoping / Aim state
        this.isAiming = false;
        this.leftMouseDown = false;
        this.activeMissileCam = null;
        this.cameraYaw = this.player.angle;
        this.cameraPitch = 0.2;
        this.atgmSelectActive = false;
        document.getElementById('sniper-scope').classList.add('hidden');
        document.getElementById('cinematic-letterbox').classList.add('hidden');
        document.getElementById('atgm-select-overlay').classList.add('hidden');
        this.camera.fov = 50;

        // Generate tactical obstacles
        this.generateMapBarriers();
        this.generateEnvironmentProps();

        // Hide overlay panels
        document.getElementById('menu-screen').classList.add('hidden');
        document.getElementById('game-over-screen').classList.add('hidden');
        document.getElementById('pause-screen').classList.add('hidden');

        // Show HUD
        document.getElementById('hud').classList.remove('hidden');

        this.state = 'PLAYING';
        this.droneActive = false;
        this.thermalView = false;
        this.cameraShake = 0;
        this.isWaveActive = false;

        // Add game-active class to hide background image
        document.body.classList.add('game-active');

        // Apply HTML state
        document.getElementById('alert-banner').classList.add('hidden');
        document.getElementById('uav-hud').classList.add('hidden');
        document.getElementById('thermal-overlay').classList.add('hidden');
        this.selectWeapon('shells');

        synths.startEngine();
        this.lastTime = performance.now();
        this.triggerWaveStart();

        requestAnimationFrame((t) => this.loop(t));
    }

    pauseGame() {
        this.state = 'PAUSED';
        document.getElementById('pause-screen').classList.remove('hidden');
        synths.stopEngine();
    }

    resumeGame() {
        this.state = 'PLAYING';
        document.getElementById('pause-screen').classList.add('hidden');
        synths.startEngine();
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    }

    quitToMenu() {
        this.state = 'MENU';
        document.body.classList.remove('game-active');
        document.getElementById('pause-screen').classList.add('hidden');
        document.getElementById('hud').classList.add('hidden');
        document.getElementById('menu-screen').classList.remove('hidden');
        this.clear3DSceneEntities();
        synths.stopEngine();
    }

    gameOver() {
        this.state = 'GAMEOVER';
        synths.stopEngine();

        // Save Highscore
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('mwt_high_score', this.highScore);
        }

        // Setup results overlays
        document.getElementById('final-score').textContent = this.formatScore(this.score);
        document.getElementById('final-wave').textContent = this.wave;
        document.getElementById('final-kills').textContent = this.killCount;
        document.getElementById('best-score-display').textContent = this.formatScore(this.highScore);

        document.getElementById('game-over-screen').classList.remove('hidden');
        document.getElementById('hud').classList.add('hidden');
    }

    clear3DSceneEntities() {
        // Clear all arrays
        this.enemies.forEach(e => this.scene.remove(e.mesh));
        this.allies.forEach(a => this.scene.remove(a.mesh));
        this.projectiles.forEach(p => this.scene.remove(p.mesh));
        this.particles.forEach(pt => this.scene.remove(pt.mesh));
        this.smokeClouds.forEach(sm => this.scene.remove(sm.group));
        this.bombers.forEach(b => this.scene.remove(b.mesh));
        this.walls.forEach(w => this.scene.remove(w.mesh));
        
        if (this.props) {
            this.props.forEach(p => this.scene.remove(p));
        }
        this.props = [];

        if (this.player) {
            this.scene.remove(this.player.mesh);
            this.player = null;
        }

        this.enemies = [];
        this.allies = [];
        this.projectiles = [];
        this.particles = [];
        this.smokeClouds = [];
        this.bombers = [];
        this.walls = [];
    }

    generateMapBarriers() {
        const wallMat = new THREE.MeshStandardMaterial({
            color: 0x3e4249,
            roughness: 0.8,
            metalness: 0.2
        });
        wallMat.userData = { origColor: 0x3e4249 };

        const barrierGeom = new THREE.BoxGeometry(10, 4.2, 3.5);
        const stripeCanvas = document.createElement('canvas');
        stripeCanvas.width = 128;
        stripeCanvas.height = 128;
        const sCtx = stripeCanvas.getContext('2d');
        sCtx.fillStyle = '#3e4249';
        sCtx.fillRect(0, 0, 128, 128);
        
        // Hazard stripes
        sCtx.strokeStyle = '#ffaa00';
        sCtx.lineWidth = 14;
        for (let i = -5; i < 15; i++) {
            sCtx.beginPath();
            sCtx.moveTo(i * 24 - 24, 0);
            sCtx.lineTo(i * 24 + 12, 128);
            sCtx.stroke();
        }
        const stripeTex = new THREE.CanvasTexture(stripeCanvas);
        stripeTex.wrapS = THREE.RepeatWrapping;
        stripeTex.wrapT = THREE.RepeatWrapping;
        stripeTex.repeat.set(2, 1);
        
        const stripeMat = new THREE.MeshStandardMaterial({
            map: stripeTex,
            roughness: 0.8,
            metalness: 0.1
        });
        stripeMat.userData = { origColor: 0xffffff };

        for (let i = 0; i < 16; i++) {
            const rx = (Math.random() - 0.5) * 160;
            const rz = (Math.random() - 0.5) * 160;
            
            if (Math.abs(rx) < 25 && Math.abs(rz) < 25) continue;

            const group = new THREE.Group();
            
            const base = new THREE.Mesh(barrierGeom, stripeMat);
            base.position.y = 2.1;
            base.castShadow = true;
            base.receiveShadow = true;
            group.add(base);

            const postGeom = new THREE.BoxGeometry(1.2, 5.0, 1.2);
            const pl = new THREE.Mesh(postGeom, wallMat);
            pl.position.set(-4.0, 2.5, 0);
            pl.castShadow = true;
            group.add(pl);

            const pr = new THREE.Mesh(postGeom, wallMat);
            pr.position.set(4.0, 2.5, 0);
            pr.castShadow = true;
            group.add(pr);

            const ry = this.getTerrainHeight(rx, rz);
            group.position.set(rx, ry, rz);
            group.rotation.y = Math.random() * Math.PI;

            this.scene.add(group);
            this.walls.push({
                mesh: group,
                x: rx,
                z: rz,
                radius: 6.5
            });
        }
    }

    generateEnvironmentProps() {
        this.props = [];
        
        // 1. Scattered rocks
        const rockGeom = new THREE.DodecahedronGeometry(1.5, 1);
        const rockMat = new THREE.MeshStandardMaterial({
            color: 0x5c4d3c,
            roughness: 0.85,
            metalness: 0.15
        });
        rockMat.userData = { origColor: 0x5c4d3c };

        for (let i = 0; i < 45; i++) {
            const rx = (Math.random() - 0.5) * 360;
            const rz = (Math.random() - 0.5) * 360;
            if (Math.abs(rx) < 25 && Math.abs(rz) < 25) continue;

            const scale = 0.5 + Math.random() * 2.2;
            const rock = new THREE.Mesh(rockGeom, rockMat);
            rock.scale.set(scale, scale * (0.6 + Math.random() * 0.6), scale);
            rock.position.set(rx, this.getTerrainHeight(rx, rz) + scale * 0.15, rz);
            rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
            rock.castShadow = true;
            rock.receiveShadow = true;
            
            this.scene.add(rock);
            this.props.push(rock);
        }

        // 2. Dead desert branches/bushes
        const branchMat = new THREE.MeshStandardMaterial({
            color: 0x3d2b1f,
            roughness: 0.9,
            metalness: 0.05
        });
        branchMat.userData = { origColor: 0x3d2b1f };

        for (let i = 0; i < 20; i++) {
            const rx = (Math.random() - 0.5) * 340;
            const rz = (Math.random() - 0.5) * 340;
            if (Math.abs(rx) < 25 && Math.abs(rz) < 25) continue;

            const group = new THREE.Group();
            
            // Central trunk
            const trunkGeom = new THREE.CylinderGeometry(0.12, 0.2, 2.5, 5);
            const trunk = new THREE.Mesh(trunkGeom, branchMat);
            trunk.position.y = 1.25;
            trunk.rotation.z = (Math.random() - 0.5) * 0.4;
            trunk.castShadow = true;
            group.add(trunk);

            // 3 small branches
            const subGeom = new THREE.CylinderGeometry(0.06, 0.1, 1.2, 4);
            subGeom.rotateZ(Math.PI / 4);
            for (let j = 0; j < 3; j++) {
                const sub = new THREE.Mesh(subGeom, branchMat);
                sub.position.set((Math.random() - 0.5) * 0.5, 1.4 + j * 0.4, (Math.random() - 0.5) * 0.5);
                sub.rotation.y = (j * Math.PI) / 1.5;
                sub.castShadow = true;
                group.add(sub);
            }

            const ry = this.getTerrainHeight(rx, rz);
            group.position.set(rx, ry, rz);
            
            this.scene.add(group);
            this.props.push(group);
        }
    }

    getTerrainHeight(x, z) {
        // Simple height calculation mirroring vertices formula
        return Math.sin(x * 0.05) * Math.cos(z * 0.05) * 1.8 + Math.sin(x * 0.015) * 4.0;
    }

    triggerWaveStart() {
        this.isWaveActive = true;
        // MWT: Spawn many tanks
        let count = 4 + this.wave * 3;
        if (this.difficulty === 'medium') count = Math.floor(count * 1.4);
        if (this.difficulty === 'hard') count = Math.floor(count * 1.8);
        
        this.enemiesRemainingToSpawn = count;
        this.spawnTimer = 0;

        // Wave text alert
        const alertBanner = document.getElementById('alert-banner');
        const alertTxt = document.getElementById('alert-text');
        alertBanner.classList.remove('hidden');
        alertTxt.textContent = `WAVE ${this.wave} INITIALIZED`;
        document.getElementById('hud-wave').textContent = this.wave;

        setTimeout(() => alertBanner.classList.add('hidden'), 3000);
    }

    spawnEnemy() {
        if (this.enemiesRemainingToSpawn <= 0) return;

        // Spawn position vector (Ring pattern around player)
        const angle = Math.random() * Math.PI * 2;
        const radius = 100 + Math.random() * 50;
        const ex = this.player.mesh.position.x + Math.sin(angle) * radius;
        const ez = this.player.mesh.position.z + Math.cos(angle) * radius;
        
        // Prevent spawning outside map limits
        if (Math.abs(ex) > 190 || Math.abs(ez) > 190) return;

        // Spawn MBT or SPG artillery unit
        const type = (this.wave >= 2 && Math.random() < 0.35) ? 'spg' : 'mbt';
        const ey = this.getTerrainHeight(ex, ez);
        
        const enemy = new EnemyTank3D(this.scene, new THREE.Vector3(ex, ey, ez), type);
        this.enemies.push(enemy);

        // Sparks flash
        this.spawnExplosionParticles(enemy.mesh.position, enemy.color, 15);
        this.enemiesRemainingToSpawn--;
    }

    // ==========================================================================
    // Weapon Actions and Homing Missiles logic
    // ==========================================================================

    selectWeapon(type) {
        this.player.activeWeapon = type;
        document.querySelectorAll('.weapon-item').forEach(x => x.classList.remove('active'));
        
        if (type === 'shells') document.getElementById('wep-shells').classList.add('active');
        if (type === 'atgm') document.getElementById('wep-missiles').classList.add('active');
        if (type === 'mg') document.getElementById('wep-mg').classList.add('active');
    }

    playerFireMain() {
        const now = performance.now() / 1000;
        if (this.player.activeWeapon !== 'shells' || now - this.player.lastShotTime < this.player.shootDelay) return;
        this.player.lastShotTime = now;

        // Barrel muzzle position calculations
        const barrelDir = new THREE.Vector3(0, 0, 1);
        barrelDir.applyQuaternion(this.player.barrelPivot.quaternion);
        barrelDir.applyQuaternion(this.player.turretGroup.quaternion);
        barrelDir.applyQuaternion(this.player.mesh.quaternion);

        // Muzzle point offset
        const muzzlePos = this.player.mesh.position.clone()
            .add(new THREE.Vector3(0, 1.4, -0.4))
            .addScaledVector(barrelDir, 5.0);

        // Create 3D Projectile
        this.projectiles.push(new Projectile3D(
            this.scene,
            muzzlePos,
            barrelDir,
            4.2, // high speed
            0x00f0ff,
            40, // damage
            true
        ));

        // Muzzle flash point light
        const flashLight = new THREE.PointLight(0xffaa00, 4.0, 25);
        flashLight.position.copy(muzzlePos);
        this.scene.add(flashLight);
        setTimeout(() => this.scene.remove(flashLight), 60);

        // Muzzle flash sparks
        this.spawnExplosionParticles(muzzlePos, 0xffaa00, 15, 0.4);
        this.spawnMuzzleShockwave(muzzlePos, barrelDir);
        this.spawnShellCasing();
        synths.playShellLaunch();
        
        // Trigger recoil
        this.player.barrelRecoil = 0.6;
        this.triggerCameraShake(2.5);
    }

    playerFireATGM(targetEnemy = null) {
        if (this.player.activeWeapon !== 'atgm') return;
        
        // Verify target locking is active and completed
        const target = targetEnemy || this.getClosestLockedEnemy();
        if (!target) return;

        const barrelDir = new THREE.Vector3(0, 0, 1);
        barrelDir.applyQuaternion(this.player.barrelPivot.quaternion);
        barrelDir.applyQuaternion(this.player.turretGroup.quaternion);
        barrelDir.applyQuaternion(this.player.mesh.quaternion);

        const muzzlePos = this.player.mesh.position.clone()
            .add(new THREE.Vector3(0, 1.4, -0.4))
            .addScaledVector(barrelDir, 4.0);

        const missileProj = new Projectile3D(
            this.scene,
            muzzlePos,
            barrelDir,
            2.2, // slower start
            0xff8c00, // orange missile glow
            80, // High lockon damage
            true,
            true, // isMissile
            target
        );
        this.projectiles.push(missileProj);
        this.activeMissileCam = missileProj; // Trigger cinematic follow

        // Muzzle flash point light
        const flashLight = new THREE.PointLight(0xff5500, 3.0, 20);
        flashLight.position.copy(muzzlePos);
        this.scene.add(flashLight);
        setTimeout(() => this.scene.remove(flashLight), 60);

        this.spawnExplosionParticles(muzzlePos, 0xff5500, 10, 0.4);
        this.spawnMuzzleShockwave(muzzlePos, barrelDir);
        synths.playMissileLaunch();
        
        // Recoil
        this.player.barrelRecoil = 0.4;
        this.triggerCameraShake(1.5);
    }

    playerFireMG() {
        // Coaxial MG runs continuously on holding Space
        const now = performance.now() / 1000;
        if (now - this.player.lastShotTime < 0.12) return;
        this.player.lastShotTime = now;

        const barrelDir = new THREE.Vector3(0, 0, 1);
        barrelDir.applyQuaternion(this.player.barrelPivot.quaternion);
        barrelDir.applyQuaternion(this.player.turretGroup.quaternion);
        barrelDir.applyQuaternion(this.player.mesh.quaternion);

        // MG slightly offset on side
        const muzzlePos = this.player.mesh.position.clone()
            .add(new THREE.Vector3(0.5, 1.5, -0.4))
            .addScaledVector(barrelDir, 3.8);

        // Bullet projectile
        this.projectiles.push(new Projectile3D(
            this.scene,
            muzzlePos,
            barrelDir,
            6.0,
            0xffff00,
            6,
            true
        ));

        // Small muzzle sparks
        if (Math.random() < 0.3) {
            this.spawnExplosionParticles(muzzlePos, 0xffcc00, 2, 0.3);
        }

        synths.playLaser();
    }

    enemyFire(enemy) {
        const barrelDir = new THREE.Vector3(0, 0, 1);
        barrelDir.applyQuaternion(enemy.barrelPivot.quaternion);
        barrelDir.applyQuaternion(enemy.turretGroup.quaternion);
        barrelDir.applyQuaternion(enemy.mesh.quaternion);

        const muzzlePos = enemy.mesh.position.clone()
            .add(new THREE.Vector3(0, 1.4, -0.4))
            .addScaledVector(barrelDir, 4.5);

        if (enemy.type === 'spg') {
            // SPG fires a high mortar shell lobby
            const shellDir = barrelDir.clone();
            shellDir.y += 0.45; // arc
            
            this.projectiles.push(new Projectile3D(
                this.scene,
                muzzlePos,
                shellDir.normalize(),
                1.9,
                0x00ff66,
                30,
                false
            ));
        } else {
            // Standard MBT straight shell fire
            this.projectiles.push(new Projectile3D(
                this.scene,
                muzzlePos,
                barrelDir,
                2.6,
                0xffb000,
                20,
                false
            ));
        }

        // Muzzle flash point light
        const flashLight = new THREE.PointLight(0xff7700, 3.0, 20);
        flashLight.position.copy(muzzlePos);
        this.scene.add(flashLight);
        setTimeout(() => this.scene.remove(flashLight), 60);

        this.spawnExplosionParticles(muzzlePos, 0xff8c00, 10, 0.5);
        this.spawnMuzzleShockwave(muzzlePos, barrelDir);
        synths.playShellLaunch();
        
        enemy.barrelRecoil = 0.5;
    }

    allyFire(ally) {
        const barrelDir = new THREE.Vector3(0, 0, 1);
        barrelDir.applyQuaternion(ally.barrelPivot.quaternion);
        barrelDir.applyQuaternion(ally.turretGroup.quaternion);
        barrelDir.applyQuaternion(ally.mesh.quaternion);

        const muzzlePos = ally.mesh.position.clone()
            .add(new THREE.Vector3(0, 1.4, -0.4))
            .addScaledVector(barrelDir, 4.5);

        this.projectiles.push(new Projectile3D(
            this.scene,
            muzzlePos,
            barrelDir,
            3.0,
            0x00f0ff,
            25,
            true // hurts enemies
        ));

        this.spawnExplosionParticles(muzzlePos, 0xffbb00, 8, 0.4);
        this.spawnMuzzleShockwave(muzzlePos, barrelDir);
        synths.playShellLaunch();
        
        ally.barrelRecoil = 0.5;
    }

    // Ability: UAV Scouting drone Mode
    toggleUAVDrone() {
        if (this.droneCooldown > 0) return;

        this.droneActive = !this.droneActive;
        const uavOverlay = document.getElementById('uav-hud');

        if (this.droneActive) {
            uavOverlay.classList.remove('hidden');
            // Turn on night vision thermal overlay automatically
            this.toggleThermalOptics(true);
            this.dronePos.copy(this.player.mesh.position);
            this.dronePos.y = 80; // Fly 80 meters high
            synths.playLockonBeep(true);
        } else {
            uavOverlay.classList.add('hidden');
            this.toggleThermalOptics(false);
            // Place on cooldown
            this.droneCooldown = 15000; // 15 seconds
            document.getElementById('drone-status-text').textContent = '15s';
            document.getElementById('drone-status-text').className = 'asset-status locked';
        }
    }

    // Ability: Call Jet Airstrike
    callAirstrike() {
        if (!this.droneActive || this.airstrikeCooldown > 0) return;

        // Spawn F-35 bomber targeting current UAV cursor coordinates
        this.bombers.push(new AirstrikeBomber3D(this.scene, this.dronePos));
        
        synths.playJetFlyby();

        // Place on cooldown
        this.airstrikeCooldown = 25000; // 25s cooldown
        document.getElementById('airstrike-status-text').textContent = '25s';
        document.getElementById('airstrike-status-text').className = 'asset-status locked';
    }

    // Ability: Deploy Smoke Screens
    deploySmoke() {
        if (this.player.smokeCount <= 0) return;

        this.player.smokeCount--;
        
        // Spawn 3 smoke clouds around player
        for (let i = 0; i < 3; i++) {
            const offset = new THREE.Vector3(
                (Math.random() - 0.5) * 12,
                0,
                (Math.random() - 0.5) * 12
            );
            const cloudPos = this.player.mesh.position.clone().add(offset);
            cloudPos.y = this.getTerrainHeight(cloudPos.x, cloudPos.z);
            
            this.smokeClouds.push(new SmokeCloud3D(this.scene, cloudPos));
        }

        // Render HTML smoke canisters indicator dots
        const dots = document.getElementById('smoke-charges').children;
        if (dots[this.player.smokeCount]) {
            dots[this.player.smokeCount].classList.remove('active');
        }

        synths.playMissileLaunch();
    }

    toggleThermalOptics(forceState = null) {
        this.thermalView = (forceState !== null) ? forceState : !this.thermalView;
        const thermalDOM = document.getElementById('thermal-overlay');
        const nvDOM = document.getElementById('nightvision-overlay');
        
        if (this.thermalView) {
            // Apply green phosphor post processing visual effects
            nvDOM.classList.remove('hidden');
            thermalDOM.classList.remove('hidden');
        } else {
            nvDOM.classList.add('hidden');
            thermalDOM.classList.add('hidden');
        }
    }

    getClosestLockedEnemy() {
        // Return enemy currently locked
        // We find the enemy closest to ground target
        let closest = null;
        let minDist = 40; // max lockon distance in 3D

        for (let enemy of this.enemies) {
            if (enemy.dead) continue;
            const dist = enemy.mesh.position.distanceTo(this.groundTarget);
            if (dist < minDist) {
                minDist = dist;
                closest = enemy;
            }
        }
        return closest;
    }

    triggerCameraShake(intensity) {
        this.cameraShake = Math.min(6.0, this.cameraShake + intensity);
    }

    updateCulling() {
        if (!this.player || this.player.dead) return;
        const playerPos = this.player.mesh.position;
        const cullDist = 160.0;
        const cullDistSq = cullDist * cullDist;

        // 1. Cull Terrain Chunks (using a slightly larger offset to prevent visual holes)
        this.terrainChunks.forEach(chunk => {
            const distSq = chunk.position.distanceToSquared(playerPos);
            chunk.visible = (distSq < cullDistSq + 12000);
        });

        // 2. Cull Barriers
        this.walls.forEach(wall => {
            const distSq = wall.mesh.position.distanceToSquared(playerPos);
            wall.mesh.visible = (distSq < cullDistSq);
        });

        // 3. Cull Rocks & Branches
        this.props.forEach(prop => {
            const distSq = prop.position.distanceToSquared(playerPos);
            prop.visible = (distSq < cullDistSq);
        });

        // 4. Cull Wreckages (Static smoke emitters)
        this.particles.forEach(p => {
            if (p.mesh && p.mesh.position && p.maxLife && p.maxLife > 5.0) {
                const distSq = p.mesh.position.distanceToSquared(playerPos);
                p.mesh.visible = (distSq < cullDistSq);
            }
        });
    }

    getEnemyFromMesh(object) {
        let parent = object;
        while (parent) {
            const found = this.enemies.find(e => e.mesh === parent);
            if (found) return found;
            parent = parent.parent;
        }
        return null;
    }

    toggleATGMSelectMode() {
        if (this.player.dead || this.droneActive) return;
        
        this.atgmSelectActive = !this.atgmSelectActive;
        const selectOverlay = document.getElementById('atgm-select-overlay');
        
        if (this.atgmSelectActive) {
            selectOverlay.classList.remove('hidden');
            this.selectWeapon('atgm');
            synths.playLockonBeep(false);
        } else {
            selectOverlay.classList.add('hidden');
            synths.playLockonBeep(true);
        }
    }

    spawnMuzzleShockwave(position, direction) {
        const ringGeom = new THREE.RingGeometry(0.1, 2.2, 16);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0xffdd88,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        const ring = new THREE.Mesh(ringGeom, ringMat);
        ring.position.copy(position);
        
        const targetPoint = position.clone().add(direction);
        ring.lookAt(targetPoint);
        
        this.scene.add(ring);
        
        this.particles.push({
            mesh: ring,
            life: 0.15,
            maxLife: 0.15,
            update: function(dt) {
                this.life -= dt;
                const scale = 1.0 + (1.0 - this.life / this.maxLife) * 4.0;
                this.mesh.scale.set(scale, scale, 1.0);
                this.mesh.material.opacity = (this.life / this.maxLife) * 0.8;
            },
            destroy: () => {
                this.scene.remove(ring);
                ring.geometry.dispose();
                ring.material.dispose();
            }
        });
    }

    spawnShellCasing() {
        if (!this.player || this.player.dead) return;
        
        const casingGeom = new THREE.CylinderGeometry(0.06, 0.06, 0.45, 6);
        casingGeom.rotateX(Math.PI / 2);
        const casingMat = new THREE.MeshStandardMaterial({
            color: 0xcd7f32,
            metalness: 0.85,
            roughness: 0.18
        });
        const casing = new THREE.Mesh(casingGeom, casingMat);
        
        const hatchWorldPos = this.player.mesh.position.clone()
            .add(new THREE.Vector3(-0.7, 1.9, -1.0).applyQuaternion(this.player.mesh.quaternion));
        
        casing.position.copy(hatchWorldPos);
        
        const rightVec = new THREE.Vector3(1.2, 0, 0).applyQuaternion(this.player.mesh.quaternion);
        const upVec = new THREE.Vector3(0, 3.2, 0);
        const backVec = new THREE.Vector3(0, 0, -0.8).applyQuaternion(this.player.mesh.quaternion);
        
        const velocity = rightVec.add(upVec).add(backVec);
        casing.castShadow = true;
        this.scene.add(casing);
        
        const spin = new THREE.Vector3(
            Math.random() * 25,
            Math.random() * 25,
            Math.random() * 25
        );
        
        const self = this;
        this.particles.push({
            mesh: casing,
            velocity: velocity,
            spin: spin,
            life: 4.0,
            maxLife: 4.0,
            update: function(dt) {
                this.life -= dt;
                
                // Gravity
                this.velocity.y -= 0.16; 
                this.mesh.position.addScaledVector(this.velocity, dt * 60);
                
                this.mesh.rotation.x += this.spin.x * dt;
                this.mesh.rotation.y += this.spin.y * dt;
                this.mesh.rotation.z += this.spin.z * dt;
                
                const groundY = self.getTerrainHeight(this.mesh.position.x, this.mesh.position.z);
                if (this.mesh.position.y <= groundY + 0.08) {
                    this.mesh.position.y = groundY + 0.08;
                    if (this.velocity.y < -0.04) {
                        this.velocity.y = -this.velocity.y * 0.35;
                        this.velocity.x *= 0.5;
                        this.velocity.z *= 0.5;
                        this.spin.multiplyScalar(0.4);
                    } else {
                        this.velocity.set(0, 0, 0);
                        this.spin.set(0, 0, 0);
                    }
                }
            },
            destroy: () => {
                this.scene.remove(casing);
                casing.geometry.dispose();
                casing.material.dispose();
            }
        });
    }

    spawnWreckage(mesh, position, rotationY) {
        const wreckage = mesh.clone();
        
        const wreckMat = new THREE.MeshStandardMaterial({
            color: 0x181818,
            roughness: 0.9,
            metalness: 0.05
        });
        
        wreckage.traverse(child => {
            if (child.isMesh) {
                child.material = wreckMat;
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });
        
        // Tilt the barrel down for dead look
        wreckage.children.forEach(child => {
            if (child instanceof THREE.Group) {
                child.children.forEach(subchild => {
                    if (subchild.position.z === 1.8) {
                        subchild.rotation.x = 0.38;
                    }
                });
            }
        });
        
        wreckage.position.copy(position);
        wreckage.rotation.y = rotationY;
        this.scene.add(wreckage);
        
        const self = this;
        let smokeTimer = 0;
        
        this.particles.push({
            mesh: wreckage,
            life: 20.0,
            maxLife: 20.0,
            update: function(dt) {
                this.life -= dt;
                
                smokeTimer += dt;
                if (smokeTimer >= 0.18 && Math.random() < 0.75) {
                    smokeTimer = 0;
                    
                    const smokePos = this.mesh.position.clone();
                    smokePos.y += 1.5;
                    smokePos.x += (Math.random() - 0.5) * 1.5;
                    smokePos.z += (Math.random() - 0.5) * 1.5;
                    
                    const smokeVel = new THREE.Vector3(
                        (Math.random() - 0.5) * 0.25,
                        0.9 + Math.random() * 0.6,
                        (Math.random() - 0.5) * 0.25
                    );
                    
                    const p = new Particle3D(
                        self.scene,
                        smokePos,
                        0x242424,
                        0.65 + Math.random() * 0.55,
                        smokeVel,
                        -0.008,
                        1.0 + Math.random() * 0.7
                    );
                    p.mesh.userData = { origColor: 0x242424 };
                    self.particles.push(p);
                }
                
                if (this.life < 3.0) {
                    const ratio = this.life / 3.0;
                    this.mesh.traverse(child => {
                        if (child.isMesh) {
                            child.material.transparent = true;
                            child.material.opacity = ratio;
                        }
                    });
                }
            },
            destroy: () => {
                self.scene.remove(wreckage);
                wreckage.traverse(child => {
                    if (child.geometry) child.geometry.dispose();
                    if (child.material) child.material.dispose();
                });
            }
        });
    }

    spawnExplosionParticles(position, color, count = 20, gravity = 0.08) {
        for (let i = 0; i < count; i++) {
            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 1.5,
                0.2 + Math.random() * 1.2,
                (Math.random() - 0.5) * 1.5
            );
            const size = 0.2 + Math.random() * 0.5;
            const p = new Particle3D(
                this.scene,
                position,
                color,
                size,
                velocity,
                gravity,
                0.6 + Math.random() * 0.5
            );
            p.mesh.userData = { origColor: color };
            this.particles.push(p);
        }
    }

    spawnPremiumExplosion(position, radius = 5.0) {
        // Flash light
        const expLight = new THREE.PointLight(0xff5500, 8.0, radius * 8);
        expLight.position.copy(position);
        expLight.position.y += 1.5;
        this.scene.add(expLight);
        setTimeout(() => this.scene.remove(expLight), 150);
        
        // Spawn fire spheres
        for (let i = 0; i < 15; i++) {
            const offset = new THREE.Vector3(
                (Math.random() - 0.5) * radius * 0.5,
                (Math.random() - 0.2) * radius * 0.5,
                (Math.random() - 0.5) * radius * 0.5
            );
            const pos = position.clone().add(offset);
            
            const colors = [0xffaa00, 0xff5500, 0xff3300, 0x444444, 0x222222];
            const color = colors[Math.floor(Math.random() * colors.length)];
            const size = radius * (0.4 + Math.random() * 0.6);
            
            const vel = new THREE.Vector3(
                (Math.random() - 0.5) * 1.5,
                0.5 + Math.random() * 2.5,
                (Math.random() - 0.5) * 1.5
            );
            
            const p = new Particle3D(
                this.scene,
                pos,
                color,
                size,
                vel,
                -0.05,
                0.4 + Math.random() * 0.4
            );
            p.mesh.userData = { origColor: color };
            this.particles.push(p);
        }
        
        // Debris shards
        const shardMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.8 });
        shardMat.userData = { origColor: 0x222222 };
        const shardGeom = new THREE.BoxGeometry(0.6, 0.6, 0.6);
        for (let i = 0; i < 8; i++) {
            const mesh = new THREE.Mesh(shardGeom, shardMat);
            mesh.position.copy(position);
            mesh.position.y += 1.0;
            
            const vel = new THREE.Vector3(
                (Math.random() - 0.5) * 6.0,
                4.0 + Math.random() * 6.0,
                (Math.random() - 0.5) * 6.0
            );
            
            this.scene.add(mesh);
            this.particles.push({
                mesh: mesh,
                velocity: vel,
                life: 1.5 + Math.random() * 1.0,
                maxLife: 2.5,
                update: function(dt) {
                    this.life -= dt;
                    this.mesh.position.addScaledVector(this.velocity, dt * 60);
                    this.velocity.y -= 0.25; // gravity
                    this.mesh.rotation.x += 0.1;
                    this.mesh.rotation.y += 0.05;
                },
                destroy: () => {
                    this.scene.remove(mesh);
                    mesh.geometry.dispose();
                    mesh.material.dispose();
                }
            });
        }
        
        // Ground shockwave ring
        const ringGeom = new THREE.RingGeometry(0.1, radius * 0.8, 16);
        ringGeom.rotateX(-Math.PI / 2);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0xffaa00,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        ringMat.userData = { origColor: 0xffaa00 };
        const ring = new THREE.Mesh(ringGeom, ringMat);
        ring.position.copy(position);
        ring.position.y += 0.2;
        this.scene.add(ring);
        
        this.particles.push({
            mesh: ring,
            life: 0.35,
            maxLife: 0.35,
            update: function(dt) {
                this.life -= dt;
                const scale = 1.0 + (1.0 - this.life / this.maxLife) * 4.0;
                this.mesh.scale.set(scale, 1.0, scale);
                this.mesh.material.opacity = (this.life / this.maxLife) * 0.8;
            },
            destroy: () => {
                this.scene.remove(ring);
                ring.geometry.dispose();
                ring.material.dispose();
            }
        });
    }

    // ==========================================================================
    // 5. Physics and Target Lock Updates
    // ==========================================================================

    update(dt) {
        if (this.state !== 'PLAYING') return;

        // Run distance-based culling every 6 frames to prevent CPU lag
        this.cullingTimer = (this.cullingTimer || 0) + dt;
        if (this.cullingTimer >= 0.1) {
            this.cullingTimer = 0;
            this.updateCulling();
        }

        // Manage tactical ability cooldowns timers
        if (this.droneCooldown > 0) {
            this.droneCooldown -= dt * 1000;
            const pct = Math.max(0, (15000 - this.droneCooldown) / 15000);
            document.getElementById('drone-cooldown-bar').style.width = `${pct * 100}%`;
            
            if (this.droneCooldown <= 0) {
                document.getElementById('drone-status-text').textContent = 'READY';
                document.getElementById('drone-status-text').className = 'asset-status neon-green';
            } else {
                document.getElementById('drone-status-text').textContent = `${Math.ceil(this.droneCooldown/1000)}s`;
            }
        }

        if (this.airstrikeCooldown > 0) {
            this.airstrikeCooldown -= dt * 1000;
            const pct = Math.max(0, (25000 - this.airstrikeCooldown) / 25000);
            document.getElementById('airstrike-cooldown-bar').style.width = `${pct * 100}%`;

            if (this.airstrikeCooldown <= 0) {
                document.getElementById('airstrike-status-text').textContent = 'READY';
                document.getElementById('airstrike-status-text').className = 'asset-status neon-green';
            } else {
                document.getElementById('airstrike-status-text').textContent = `${Math.ceil(this.airstrikeCooldown/1000)}s`;
            }
        }

        // Spacebar or continuous Left-click coaxial machine gun
        if ((this.keys[' '] || this.leftMouseDown) && this.player.activeWeapon === 'mg') {
            this.playerFireMG();
        }

        // Raycast mouse vector onto 3D terrain chunks to find aiming coordinates
        this.raycaster.setFromCamera(this.mousePos, this.camera);
        const intersects = this.raycaster.intersectObjects(this.terrainChunks);
        if (intersects.length > 0) {
            this.groundTarget.copy(intersects[0].point);
            // Force Y above terrain slightly
            this.groundTarget.y = this.getTerrainHeight(this.groundTarget.x, this.groundTarget.z);
        }

        // UAV Drone movement updates
        if (this.droneActive) {
            let uavSpeed = 2.0;
            if (this.keys['w'] || this.keys['arrowup']) this.dronePos.z -= uavSpeed;
            if (this.keys['s'] || this.keys['arrowdown']) this.dronePos.z += uavSpeed;
            if (this.keys['a'] || this.keys['arrowleft']) this.dronePos.x -= uavSpeed;
            if (this.keys['d'] || this.keys['arrowright']) this.dronePos.x += uavSpeed;
            
            // Limit boundaries
            this.dronePos.x = Math.max(-190, Math.min(190, this.dronePos.x));
            this.dronePos.z = Math.max(-190, Math.min(190, this.dronePos.z));
            this.dronePos.y = 80;
        }

        // 1. Update Player position and steering
        if (!this.droneActive) {
            // MWT: A/D keys rotate the camera yaw, and the tank chassis will naturally follow it
            const manualTurnSpeed = 0.02 * dt * 60;
            if (this.keys['a'] || this.keys['arrowleft']) {
                this.cameraYaw += manualTurnSpeed;
            }
            if (this.keys['d'] || this.keys['arrowright']) {
                this.cameraYaw -= manualTurnSpeed;
            }

            this.player.updateControls(this.keys, this.cameraYaw, this.cameraPitch, dt);
            
            // Adjust elevation Y dynamically to hug the hills
            const playerTerrainY = this.getTerrainHeight(this.player.mesh.position.x, this.player.mesh.position.z);
            this.player.mesh.position.y += (playerTerrainY - this.player.mesh.position.y) * 0.2;

            // Engine sound pitches
            const speedRatio = Math.abs(this.player.speed) / this.player.maxSpeed;
            synths.updateEnginePitch(speedRatio);

            // Track dust particles
            if (Math.abs(this.player.speed) > 0.15 && Math.random() < 0.25) {
                const angle = this.player.angle;
                const leftPos = this.player.mesh.position.clone()
                    .add(new THREE.Vector3(-1.8, 0.2, -2.5).applyQuaternion(this.player.mesh.quaternion));
                const rightPos = this.player.mesh.position.clone()
                    .add(new THREE.Vector3(1.8, 0.2, -2.5).applyQuaternion(this.player.mesh.quaternion));
                
                const dustVel = new THREE.Vector3(-Math.sin(angle) * this.player.speed * 0.4, 0.3 + Math.random()*0.4, -Math.cos(angle) * this.player.speed * 0.4);
                
                const p1 = new Particle3D(
                    this.scene,
                    leftPos,
                    0xbda78d,
                    0.6 + Math.random() * 0.5,
                    dustVel.clone().add(new THREE.Vector3((Math.random()-0.5)*0.2, 0, (Math.random()-0.5)*0.2)),
                    -0.03,
                    0.4 + Math.random()*0.4
                );
                p1.mesh.userData = { origColor: 0xbda78d };
                this.particles.push(p1);
                
                const p2 = new Particle3D(
                    this.scene,
                    rightPos,
                    0xbda78d,
                    0.6 + Math.random() * 0.5,
                    dustVel.clone().add(new THREE.Vector3((Math.random()-0.5)*0.2, 0, (Math.random()-0.5)*0.2)),
                    -0.03,
                    0.4 + Math.random()*0.4
                );
                p2.mesh.userData = { origColor: 0xbda78d };
                this.particles.push(p2);
            }
        }

        // Player Bounds check
        if (this.player.mesh.position.x < -195) this.player.mesh.position.x = -195;
        if (this.player.mesh.position.x > 195) this.player.mesh.position.x = 195;
        if (this.player.mesh.position.z < -195) this.player.mesh.position.z = -195;
        if (this.player.mesh.position.z > 195) this.player.mesh.position.z = 195;

        // Player vs Obstacles collisions
        this.resolveBarriersCollisions(this.player);

        // 2. Wave Spawns Enemy Logic
        if (this.isWaveActive) {
            if (this.enemiesRemainingToSpawn > 0) {
                this.spawnTimer += dt;
                // MWT: Faster spawning
                const limit = (this.difficulty === 'hard') ? 1.1 : 1.6;
                if (this.spawnTimer >= limit) {
                    this.spawnEnemy();
                    this.spawnTimer = 0;
                }
            } else if (this.enemies.length === 0) {
                // Wave Clear!
                this.isWaveActive = false;
                this.score += 1000 * this.wave;
                this.wave++;
                
                // Refill smokes
                this.player.smokeCount = Math.min(3, this.player.smokeCount + 1);
                const dots = document.getElementById('smoke-charges').children;
                for (let i = 0; i < this.player.smokeCount; i++) {
                    dots[i].classList.add('active');
                }

                synths.playLockonBeep(true);
                this.triggerWaveStart();
            }
        }

        // 3. Update Allies AI & Logic (MWT 5v5 team match)
        for (let i = this.allies.length - 1; i >= 0; i--) {
            const ally = this.allies[i];
            ally.updateAI(this.enemies, this.walls, this.smokeClouds, dt);
            
            const allyY = this.getTerrainHeight(ally.mesh.position.x, ally.mesh.position.z);
            ally.mesh.position.y += (allyY - ally.mesh.position.y) * 0.2;
            
            if (ally.mesh.position.x < -195) ally.mesh.position.x = -195;
            if (ally.mesh.position.x > 195) ally.mesh.position.x = 195;
            if (ally.mesh.position.z < -195) ally.mesh.position.z = -195;
            if (ally.mesh.position.z > 195) ally.mesh.position.z = 195;
            
            this.resolveBarriersCollisions(ally);
            
            if (ally.targetEnemy && !ally.targetEnemy.dead) {
                const dist = ally.mesh.position.distanceTo(ally.targetEnemy.mesh.position);
                if (dist < 130) {
                    const now = performance.now() / 1000;
                    if (now - ally.lastShotTime >= ally.shootDelay) {
                        this.allyFire(ally);
                        ally.lastShotTime = now + (Math.random() * 0.8 - 0.4);
                    }
                }
            }
            
            // Ally vs Enemy collision push-out
            for (let enemy of this.enemies) {
                const dist = ally.mesh.position.distanceTo(enemy.mesh.position);
                const sumR = ally.radius + enemy.radius;
                if (dist < sumR) {
                    const overlap = sumR - dist;
                    const push = enemy.mesh.position.clone().sub(ally.mesh.position).normalize().multiplyScalar(overlap * 0.5);
                    ally.mesh.position.sub(push);
                    enemy.mesh.position.add(push);
                }
            }
            
            // Ally vs Player collision push-out
            const distToPlayer = ally.mesh.position.distanceTo(this.player.mesh.position);
            const sumRPlayer = ally.radius + this.player.radius;
            if (distToPlayer < sumRPlayer) {
                const overlap = sumRPlayer - distToPlayer;
                const push = this.player.mesh.position.clone().sub(ally.mesh.position).normalize().multiplyScalar(overlap * 0.5);
                ally.mesh.position.sub(push);
                this.player.mesh.position.add(push);
            }
            
            if (ally.health <= 0) {
                this.spawnPremiumExplosion(ally.mesh.position, 9.0);
                this.spawnWreckage(ally.mesh, ally.mesh.position, ally.angle);
                this.scene.remove(ally.mesh);
                this.allies.splice(i, 1);
            }
        }

        // 4. Update Enemies AI (Now targets allies too)
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            enemy.updateAI(this.player.mesh.position, this.allies, this.walls, this.smokeClouds, dt);
            
            // Adjust heights Y
            const enemyY = this.getTerrainHeight(enemy.mesh.position.x, enemy.mesh.position.z);
            enemy.mesh.position.y += (enemyY - enemy.mesh.position.y) * 0.2;

            // Track dust
            if (Math.random() < 0.15) {
                const angle = enemy.angle;
                const eSpeed = enemy.maxSpeed * 0.5;
                const leftPos = enemy.mesh.position.clone()
                    .add(new THREE.Vector3(-1.8, 0.2, -2.5).applyQuaternion(enemy.mesh.quaternion));
                const rightPos = enemy.mesh.position.clone()
                    .add(new THREE.Vector3(1.8, 0.2, -2.5).applyQuaternion(enemy.mesh.quaternion));
                
                const dustVel = new THREE.Vector3(-Math.sin(angle) * eSpeed * 0.4, 0.2 + Math.random()*0.3, -Math.cos(angle) * eSpeed * 0.4);
                
                const p1 = new Particle3D(
                    this.scene,
                    leftPos,
                    0xbda78d,
                    0.5 + Math.random() * 0.4,
                    dustVel.clone().add(new THREE.Vector3((Math.random()-0.5)*0.1, 0, (Math.random()-0.5)*0.1)),
                    -0.02,
                    0.3 + Math.random()*0.3
                );
                p1.mesh.userData = { origColor: 0xbda78d };
                this.particles.push(p1);

                const p2 = new Particle3D(
                    this.scene,
                    rightPos,
                    0xbda78d,
                    0.5 + Math.random() * 0.4,
                    dustVel.clone().add(new THREE.Vector3((Math.random()-0.5)*0.1, 0, (Math.random()-0.5)*0.1)),
                    -0.02,
                    0.3 + Math.random()*0.3
                );
                p2.mesh.userData = { origColor: 0xbda78d };
                this.particles.push(p2);
            }

            // Bounds
            if (enemy.mesh.position.x < -195) enemy.mesh.position.x = -195;
            if (enemy.mesh.position.x > 195) enemy.mesh.position.x = 195;
            if (enemy.mesh.position.z < -195) enemy.mesh.position.z = -195;
            if (enemy.mesh.position.z > 195) enemy.mesh.position.z = 195;

            this.resolveBarriersCollisions(enemy);

            // Enemy Shooting logic
            const dist = enemy.mesh.position.distanceTo(this.player.mesh.position);
            // Verify player not inside smoke
            let playerHidden = false;
            for (let c of this.smokeClouds) {
                if (this.player.mesh.position.distanceTo(c.position) < c.radius) {
                    playerHidden = true;
                    break;
                }
            }

            if (!playerHidden && dist < 140) {
                const now = performance.now() / 1000;
                if (now - enemy.lastShotTime >= enemy.shootDelay) {
                    this.enemyFire(enemy);
                    enemy.lastShotTime = now + (Math.random() * 0.5 - 0.25);
                }
            }

            // Push-out collision player vs enemy
            const distToPlayer = enemy.mesh.position.distanceTo(this.player.mesh.position);
            const sumR = enemy.radius + this.player.radius;
            if (distToPlayer < sumR) {
                const overlap = sumR - distToPlayer;
                const push = enemy.mesh.position.clone().sub(this.player.mesh.position).normalize().multiplyScalar(overlap * 0.5);
                this.player.mesh.position.sub(push);
                enemy.mesh.position.add(push);
            }

            // Remove dead enemies & spawn wreckage (MWT feature)
            if (enemy.health <= 0) {
                this.spawnPremiumExplosion(enemy.mesh.position, 9.0);
                this.triggerCameraShake(3.5);
                
                this.score += (enemy.type === 'spg') ? 400 : 250;
                this.killCount++;
                
                this.spawnWreckage(enemy.mesh, enemy.mesh.position, enemy.angle);
                this.scene.remove(enemy.mesh);
                
                this.enemies.splice(i, 1);
            }
        }

        // 4. Update UAV Airstrike Bombers
        for (let i = this.bombers.length - 1; i >= 0; i--) {
            const bomber = this.bombers[i];
            bomber.update(dt, this.projectiles, this.particles);
            if (bomber.inactive) {
                bomber.destroy();
                this.bombers.splice(i, 1);
            }
        }

        if (this.cinematicLingerTimer > 0) {
            this.cinematicLingerTimer -= dt;
            if (this.cinematicLingerTimer <= 0) {
                this.activeMissileCam = null;
            }
        }

        // 5. Update Projectiles physics
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const proj = this.projectiles[i];
            proj.update(dt, this.enemies, this.player, this.smokeClouds, this.particles);

            let hit = false;

            // Projectile vs Terrain ground height
            const currentGroundY = this.getTerrainHeight(proj.mesh.position.x, proj.mesh.position.z);
            if (proj.mesh.position.y <= currentGroundY) {
                this.spawnPremiumExplosion(proj.mesh.position, proj.isMissile ? 7.5 : 4.0);
                this.triggerCameraShake(proj.isMissile ? 3.0 : 1.5);
                
                // Explode AoE for guided missiles
                if (proj.isMissile) {
                    this.resolveAoEDamage(proj.mesh.position, 18.0, proj.damage);
                    if (proj === this.activeMissileCam) {
                        this.cinematicLingerTimer = 1.5;
                        this.cinematicLingerPos.copy(proj.mesh.position);
                    }
                }

                proj.inactive = true;
                hit = true;
            }

            if (hit) {
                proj.destroy();
                this.projectiles.splice(i, 1);
                continue;
            }

            // Projectiles vs concrete barrier blocks
            for (let wall of this.walls) {
                const distSq = (proj.mesh.position.x - wall.x)**2 + (proj.mesh.position.z - wall.z)**2;
                if (distSq < (wall.radius)**2 && Math.abs(proj.mesh.position.y - wall.mesh.position.y) < 4) {
                    this.spawnPremiumExplosion(proj.mesh.position, proj.isMissile ? 7.5 : 3.5);
                    this.triggerCameraShake(1.0);
                    
                    if (proj.isMissile) {
                        this.resolveAoEDamage(proj.mesh.position, 18.0, proj.damage);
                        if (proj === this.activeMissileCam) {
                            this.cinematicLingerTimer = 1.5;
                            this.cinematicLingerPos.copy(proj.mesh.position);
                        }
                    }

                    proj.inactive = true;
                    hit = true;
                    break;
                }
            }
            if (hit) {
                proj.destroy();
                this.projectiles.splice(i, 1);
                continue;
            }

            // Projectile vs Tanks hits (Improved Cylinder Collision)
            if (proj.isPlayer) {
                // Player / Ally projectile hits enemy
                for (let enemy of this.enemies) {
                    const dx = proj.mesh.position.x - enemy.mesh.position.x;
                    const dz = proj.mesh.position.z - enemy.mesh.position.z;
                    const distXZ = Math.sqrt(dx*dx + dz*dz);
                    
                    const projY = proj.mesh.position.y;
                    const tankMinY = enemy.mesh.position.y;
                    const tankMaxY = enemy.mesh.position.y + 3.2;

                    if (distXZ < enemy.radius + 1.2 && projY >= tankMinY && projY <= tankMaxY) {
                        enemy.takeDamage(proj.damage);
                        this.spawnPremiumExplosion(proj.mesh.position, proj.isMissile ? 8.5 : 4.5);
                        
                        if (proj.isMissile) {
                            this.resolveAoEDamage(proj.mesh.position, 18.0, proj.damage);
                            if (proj === this.activeMissileCam) {
                                this.cinematicLingerTimer = 1.5;
                                this.cinematicLingerPos.copy(proj.mesh.position);
                            }
                        } else {
                            synths.playHit();
                        }
                        
                        proj.inactive = true;
                        hit = true;
                        break;
                    }
                }
            } else {
                // Enemy shell hits player / allies
                const dxP = proj.mesh.position.x - this.player.mesh.position.x;
                const dzP = proj.mesh.position.z - this.player.mesh.position.z;
                const distXZP = Math.sqrt(dxP*dxP + dzP*dzP);
                
                const projY = proj.mesh.position.y;
                const playerMinY = this.player.mesh.position.y;
                const playerMaxY = this.player.mesh.position.y + 3.2;

                if (distXZP < this.player.radius + 1.2 && projY >= playerMinY && projY <= playerMaxY) {
                    this.player.takeDamage(proj.damage);
                    this.spawnPremiumExplosion(proj.mesh.position, 5.5);
                    this.triggerCameraShake(4.0);

                    proj.inactive = true;
                    hit = true;
                } else {
                    for (let ally of this.allies) {
                        const dxA = proj.mesh.position.x - ally.mesh.position.x;
                        const dzA = proj.mesh.position.z - ally.mesh.position.z;
                        const distXZA = Math.sqrt(dxA*dxA + dzA*dzA);
                        const allyMinY = ally.mesh.position.y;
                        const allyMaxY = ally.mesh.position.y + 3.2;

                        if (distXZA < ally.radius + 1.2 && projY >= allyMinY && projY <= allyMaxY) {
                            ally.takeDamage(proj.damage);
                            this.spawnPremiumExplosion(proj.mesh.position, 5.5);

                            proj.inactive = true;
                            hit = true;
                            break;
                        }
                    }
                }
            }

            if (proj.inactive && !hit) {
                if (proj === this.activeMissileCam) {
                    this.cinematicLingerTimer = 1.0;
                    this.cinematicLingerPos.copy(proj.mesh.position);
                }
                proj.destroy();
                this.projectiles.splice(i, 1);
            }
        }

        // 6. Update Smoke clouds
        for (let i = this.smokeClouds.length - 1; i >= 0; i--) {
            const sc = this.smokeClouds[i];
            sc.update(dt);
            if (sc.life <= 0) {
                sc.destroy();
                this.smokeClouds.splice(i, 1);
            }
        }

        // 7. Update Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const pt = this.particles[i];
            pt.update(dt);
            if (pt.life <= 0) {
                pt.destroy();
                this.particles.splice(i, 1);
            }
        }

        // 8. Manage Target Lock-On GUI
        this.updateTargetLockTelemetric(dt);

        // Update indicators
        this.updateHUDIndicators();

        // Game Over trigger
        if (this.player.health <= 0) {
            this.gameOver();
        }
    }

    resolveBarriersCollisions(tank) {
        for (let wall of this.walls) {
            const distVecX = tank.mesh.position.x - wall.x;
            const distVecZ = tank.mesh.position.z - wall.z;
            const distSq = distVecX * distVecX + distVecZ * distVecZ;
            const sumR = tank.radius + wall.radius - 2.5; // slight tolerance offset

            if (distSq < sumR * sumR) {
                const dist = Math.sqrt(distSq);
                const overlap = sumR - dist;
                
                // Push-out sliding
                tank.mesh.position.x += (distVecX / dist) * overlap;
                tank.mesh.position.z += (distVecZ / dist) * overlap;
            }
        }
    }

    resolveAoEDamage(center, radius, damage) {
        // Deal splash damage to nearby enemies
        for (let enemy of this.enemies) {
            const dist = enemy.mesh.position.distanceTo(center);
            if (dist < radius) {
                // Proportional damage dropoff
                const falloff = 1.0 - (dist / radius);
                enemy.takeDamage(Math.floor(damage * falloff));
            }
        }
    }

    // ATGM guided lock reticle updates
    updateTargetLockTelemetric(dt) {
        const lockBox = document.getElementById('lockon-box');
        
        if (this.player.activeWeapon !== 'atgm' || this.droneActive) {
            lockBox.classList.add('hidden');
            this.lockProgress = 0;
            this.lockedEnemyRef = null;
            return;
        }

        const lockedTarget = this.getClosestLockedEnemy();
        if (lockedTarget) {
            this.lockedEnemyRef = lockedTarget;
            lockBox.classList.remove('hidden');

            // Project 3D coordinate onto 2D screen coordinate space
            const projPos = lockedTarget.mesh.position.clone();
            projPos.y += 1.5; // turret elevation
            projPos.project(this.camera);

            // Translate normalized coordinates to screen pixel offsets (Responsive fullscreen)
            const px = (projPos.x * 0.5 + 0.5) * window.innerWidth;
            const py = (-(projPos.y * 0.5) + 0.5) * window.innerHeight;

            lockBox.style.left = `${px - 40}px`;
            lockBox.style.top = `${py - 40}px`;

            if (!this.lockProgress) this.lockProgress = 0;

            if (this.lockProgress < 100) {
                this.lockProgress += dt * 75; // Takes ~1.3 seconds
                document.getElementById('lockon-text').textContent = 'LOCKING';
                document.getElementById('lockon-text').style.color = '#ffb000'; // Amber warning
                document.getElementById('lockon-progress-bar').style.width = `${this.lockProgress}%`;
                
                if (Math.random() < 0.15) synths.playLockonBeep(false);
            } else {
                document.getElementById('lockon-text').textContent = 'LOCKED';
                document.getElementById('lockon-text').style.color = '#ff3333'; // Red confirmed
                document.getElementById('lockon-progress-bar').style.width = `100%`;
                
                if (Math.random() < 0.05) synths.playLockonBeep(true);
            }
        } else {
            lockBox.classList.add('hidden');
            this.lockProgress = 0;
            this.lockedEnemyRef = null;
        }
    }

    updateHUDIndicators() {
        document.getElementById('health-bar').style.width = `${this.player.health}%`;
        document.getElementById('health-text').textContent = `${this.player.health}%`;

        document.getElementById('shield-bar').style.width = `${this.player.shield}%`;
        document.getElementById('shield-text').textContent = `${this.player.shield}%`;

        document.getElementById('hud-score').textContent = this.formatScore(this.score);

        // Update rangefinder text
        const distToTarget = this.player.mesh.position.distanceTo(this.groundTarget);
        document.getElementById('range-value').textContent = `${Math.ceil(distToTarget * 3)}m`; // Scale display meters

        // Update compass heading string
        let angleDeg = Math.floor(this.player.angle * (180 / Math.PI)) % 360;
        if (angleDeg < 0) angleDeg += 360;
        
        let headingText = 'N';
        if (angleDeg >= 45 && angleDeg < 135) headingText = 'E';
        else if (angleDeg >= 135 && angleDeg < 225) headingText = 'S';
        else if (angleDeg >= 225 && angleDeg < 315) headingText = 'W';

        document.getElementById('compass-heading').textContent = `${angleDeg.toString().padStart(3, '0')}° ${headingText}`;

        // HUD warning indicator if enemy projectile is incoming towards player
        let incoming = false;
        for (let p of this.projectiles) {
            if (!p.isPlayer && p.mesh.position.distanceTo(this.player.mesh.position) < 45) {
                incoming = true;
                break;
            }
        }
        const alertBanner = document.getElementById('alert-banner');
        if (incoming) {
            alertBanner.classList.remove('hidden');
            document.getElementById('alert-text').textContent = 'HOSTILE PROJECTILE DETECTED';
        } else if (alertBanner.textContent !== `WAVE ${this.wave} INITIALIZED`) {
            alertBanner.classList.add('hidden');
        }

        // ATGM selection ammo indicator
        if (this.player.activeWeapon === 'atgm') {
            const ammoText = (this.lockProgress >= 100) ? 'LAUNCH OK' : 'LOCK REQ';
            document.getElementById('atgm-ammo-status').textContent = ammoText;
            document.getElementById('atgm-ammo-status').className = (this.lockProgress >= 100) ? 'wep-status neon-red' : 'wep-status neon-amber';
        } else {
            document.getElementById('atgm-ammo-status').textContent = 'STANDBY';
            document.getElementById('atgm-ammo-status').className = 'wep-status';
        }
    }

    formatScore(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

    // ==========================================================================
    // 6. Camera Offset Vectors & Rendering
    // ==========================================================================

    render() {
        // Decrease camera shake
        this.cameraShake *= 0.9;
        if (this.cameraShake < 0.05) this.cameraShake = 0;

        // Billboard 3D health bars
        if (this.player && this.player.healthBarGroup) {
            this.player.healthBarGroup.quaternion.copy(this.camera.quaternion);
        }
        this.enemies.forEach(e => {
            if (e.healthBarGroup) e.healthBarGroup.quaternion.copy(this.camera.quaternion);
            if (e.targetMarker) {
                e.targetMarker.visible = this.atgmSelectActive && !e.dead;
                if (e.targetMarker.visible) {
                    e.targetMarker.quaternion.copy(this.camera.quaternion);
                    e.targetMarker.rotation.z += 0.02; // Spin effect
                }
            }
        });
        this.allies.forEach(a => {
            if (a.healthBarGroup) a.healthBarGroup.quaternion.copy(this.camera.quaternion);
        });

        // Dynamic Thermal FLIR Optic swaps
        if (this.thermalView) {
            this.scene.background.setHex(0x050815);
            if (this.scene.fog) {
                this.scene.fog.color.setHex(0x050815);
            }
            
            if (this.terrainMaterial) {
                this.terrainMaterial.color.setHex(0x0c122c);
                if (this.terrainMaterial.emissive) this.terrainMaterial.emissive.setHex(0x000000);
            }

            if (this.props) {
                this.props.forEach(p => {
                    p.traverse(child => {
                        if (child.material) {
                            child.material.color.setHex(0x080f24);
                            if (child.material.emissive) child.material.emissive.setHex(0x000000);
                        }
                    });
                });
            }

            if (this.walls) {
                this.walls.forEach(w => {
                    w.mesh.traverse(child => {
                        if (child.material) {
                            child.material.color.setHex(0x0b1126);
                            if (child.material.emissive) child.material.emissive.setHex(0x000000);
                        }
                    });
                });
            }

            if (this.player && !this.player.dead) {
                this.player.mesh.traverse(child => {
                    if (child.material) {
                        child.material.color.setHex(0xffffff);
                        if (child.material.emissive) child.material.emissive.setHex(0xffaa00);
                    }
                });
            }

            this.enemies.forEach(e => {
                if (!e.dead) {
                    e.mesh.traverse(child => {
                        if (child.material) {
                            child.material.color.setHex(0xffaa00);
                            if (child.material.emissive) child.material.emissive.setHex(0xff3300);
                        }
                    });
                }
            });

            this.particles.forEach(p => {
                if (p.mesh && p.mesh.material) {
                    p.mesh.material.color.setHex(0xffffff);
                    if (p.mesh.material.emissive) p.mesh.material.emissive.setHex(0xffaa00);
                }
            });
        } else {
            // Revert back to warm desert daytime coloring
            const fogColor = 0xbca07a;
            this.scene.background.setHex(fogColor);
            if (this.scene.fog) {
                this.scene.fog.color.setHex(fogColor);
            }

            if (this.terrainMaterial) {
                this.terrainMaterial.color.setHex(0xffffff);
                if (this.terrainMaterial.emissive) this.terrainMaterial.emissive.setHex(0x000000);
            }

            if (this.props) {
                this.props.forEach(p => {
                    p.traverse(child => {
                        if (child.material) {
                            child.material.color.setHex(child.material.userData.origColor || 0x5c4d3c);
                            if (child.material.emissive) child.material.emissive.setHex(0x000000);
                        }
                    });
                });
            }

            if (this.walls) {
                this.walls.forEach(w => {
                    w.mesh.traverse(child => {
                        if (child.material) {
                            child.material.color.setHex(child.material.userData.origColor || 0x3e4249);
                            if (child.material.emissive) child.material.emissive.setHex(0x000000);
                        }
                    });
                });
            }

            if (this.player && !this.player.dead) {
                this.player.mesh.traverse(child => {
                    if (child.material) {
                        child.material.color.setHex(child.material.userData.origColor || this.player.color);
                        if (child.material.emissive) child.material.emissive.setHex(0x000000);
                    }
                });
            }

            this.enemies.forEach(e => {
                if (!e.dead) {
                    e.mesh.traverse(child => {
                        if (child.material) {
                            child.material.color.setHex(child.material.userData.origColor || e.color);
                            if (child.material.emissive) child.material.emissive.setHex(0x000000);
                        }
                    });
                }
            });

            this.particles.forEach(p => {
                if (p.mesh && p.mesh.material) {
                    p.mesh.material.color.setHex(p.mesh.userData.origColor || 0xffffff);
                    if (p.mesh.material.emissive) p.mesh.material.emissive.setHex(0x000000);
                }
            });
        }

        // Position camera relative to drone view or third-person tank follow (MWT Missile Cam & Sniper Scoping)
        if (this.droneActive) {
            this.camera.position.set(this.dronePos.x, this.dronePos.y, this.dronePos.z);
            this.camera.lookAt(new THREE.Vector3(this.dronePos.x, 0, this.dronePos.z));
            
            const uavTicks = document.getElementById('compass-heading');
            uavTicks.textContent = `UAV ALT: 80m`;
            if (this.player) this.player.mesh.visible = true;
        } else if (this.activeMissileCam && !this.activeMissileCam.inactive) {
            // Cinematic Missile-Cam view
            document.getElementById('cinematic-letterbox').classList.remove('hidden');
            if (this.player) this.player.mesh.visible = true;

            const missile = this.activeMissileCam;
            const backOffset = missile.velocity.clone().normalize().multiplyScalar(-6.5);
            backOffset.y += 1.6;
            
            const camTargetPos = missile.mesh.position.clone().add(backOffset);
            this.camera.position.lerp(camTargetPos, 0.25);
            
            this.camera.lookAt(missile.mesh.position);
        } else if (this.cinematicLingerTimer > 0) {
            // Linger camera on explosion
            document.getElementById('cinematic-letterbox').classList.remove('hidden');
            if (this.player) this.player.mesh.visible = true;
            this.camera.lookAt(this.cinematicLingerPos);
        } else if (this.isAiming) {
            // First-person Sniper Scope view
            document.getElementById('cinematic-letterbox').classList.add('hidden');
            
            const turretDir = new THREE.Vector3(0, 0.4, 1.8);
            turretDir.applyQuaternion(this.player.turretGroup.quaternion);
            turretDir.applyQuaternion(this.player.mesh.quaternion);
            
            const scopeCamPos = this.player.mesh.position.clone()
                .add(new THREE.Vector3(0, 2.05, 0))
                .addScaledVector(turretDir, 1.25);
                
            this.camera.position.copy(scopeCamPos);
            
            const barrelDir = new THREE.Vector3(0, 0, 1);
            barrelDir.applyQuaternion(this.player.barrelPivot.quaternion);
            barrelDir.applyQuaternion(this.player.turretGroup.quaternion);
            barrelDir.applyQuaternion(this.player.mesh.quaternion);
            
            const lookPoint = scopeCamPos.clone().add(barrelDir);
            this.camera.lookAt(lookPoint);
            
            // Hide player tank so it doesn't block sniper reticle view
            this.player.mesh.visible = false;
            
            // Update scope HUD
            const dist = this.player.mesh.position.distanceTo(this.groundTarget);
            document.getElementById('scope-range').textContent = `${Math.ceil(dist * 3)}m`;
        } else {
            // Restore camera & hide widescreen bars
            document.getElementById('cinematic-letterbox').classList.add('hidden');
            if (this.player) this.player.mesh.visible = true;

            const backDist = 18.0;
            const height = 6.5;
            
            // MWT: Calculate orbital camera offset from Yaw & Pitch
            const offset = new THREE.Vector3(0, 0, -1);
            offset.applyAxisAngle(new THREE.Vector3(1, 0, 0), this.cameraPitch);
            offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.cameraYaw);
            offset.multiplyScalar(backDist);
            offset.y += height;

            const targetCamPos = this.player.mesh.position.clone().add(offset);
            this.camera.position.lerp(targetCamPos, 0.25);
            
            const lookPoint = this.player.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0));
            
            if (this.cameraShake > 0) {
                this.camera.position.x += (Math.random() - 0.5) * this.cameraShake;
                this.camera.position.y += (Math.random() - 0.5) * this.cameraShake;
                this.camera.position.z += (Math.random() - 0.5) * this.cameraShake;
            }

            this.camera.lookAt(lookPoint);
        }

        this.drawRadarMinimap();
        this.renderer.render(this.scene, this.camera);
    }

    drawRadarMinimap() {
        const canvas = document.getElementById('radarCanvas');
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const scale = 0.55; // Fit map bounds within radar circle

        // Center dot: Player (Green vector arrow)
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-this.player.angle);
        
        ctx.fillStyle = '#00ff66';
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(-4, 3);
        ctx.lineTo(4, 3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Draw allies relative to player position
        const px = this.player.mesh.position.x;
        const pz = this.player.mesh.position.z;

        for (let ally of this.allies) {
            const dx = ally.mesh.position.x - px;
            const dz = ally.mesh.position.z - pz;
            const rx = dx * scale;
            const ry = dz * scale;
            const dist = Math.sqrt(rx*rx + ry*ry);
            if (dist < cx - 4) {
                ctx.fillStyle = '#00f0ff'; // Cyan for allies
                ctx.beginPath();
                ctx.arc(cx + rx, cy + ry, 3.5, 0, Math.PI*2);
                ctx.fill();
            }
        }

        // Draw enemies relative to player position
        for (let enemy of this.enemies) {
            const dx = enemy.mesh.position.x - px;
            const dz = enemy.mesh.position.z - pz;

            // Rotate relative to player heading
            const rx = dx * scale;
            const ry = dz * scale;

            // Draw orange dot if within radar range boundary
            const dist = Math.sqrt(rx*rx + ry*ry);
            if (dist < cx - 4) {
                ctx.fillStyle = enemy.type === 'spg' ? '#ffb000' : '#ff3333';
                ctx.beginPath();
                ctx.arc(cx + rx, cy + ry, 3.5, 0, Math.PI*2);
                ctx.fill();
            }
        }

        // Draw smoke clouds as cyan circles
        for (let sc of this.smokeClouds) {
            const dx = sc.position.x - px;
            const dz = sc.position.z - pz;
            const rx = dx * scale;
            const ry = dz * scale;
            const radius = sc.radius * scale;

            ctx.fillStyle = 'rgba(0, 240, 255, 0.15)';
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(cx + rx, cy + ry, radius, 0, Math.PI*2);
            ctx.fill();
            ctx.stroke();
        }
    }

    loop(timestamp) {
        if (this.state !== 'PLAYING') return;

        // Delta time
        const dt = Math.min(0.1, (timestamp - this.lastTime) / 1000);
        this.lastTime = timestamp;

        this.update(dt);
        this.render();

        requestAnimationFrame((t) => this.loop(t));
    }
}

// Initialise Game Instance on window load (only once)
if (typeof window !== 'undefined' && !window.gameInitialized) {
    window.gameInitialized = true;
    window.addEventListener('load', () => {
        if (!window.game) {
            window.game = new Game3D();
        }
    });
}
