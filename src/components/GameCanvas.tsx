import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { GameSettings, PlayerState, BossState, ObstacleState, EnemyState, ItemState, BulletState, PortalState } from '../types';
import { sound } from './SoundManager';

// --- Particles Engine ---
interface VisualParticle {
  id: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

// --- Billboard Sprite with vertical anchor offset to fix the half-body bug ---
interface BillboardSpriteProps {
  url: string;
  cols: number;
  rows: number;
  frame: number;
  row: number;
  flipX: boolean;
  scale?: [number, number, number];
  color?: string;
  opacity?: number;
}

function BillboardSprite({
  url,
  cols,
  rows,
  frame,
  row,
  flipX,
  scale = [2.2, 2.2, 1],
  color = '#ffffff',
  opacity = 1.0
}: BillboardSpriteProps) {
  const baseTex = useTexture(url);
  
  // Create unique clone of the texture for correct rendering offsets
  const texture = useMemo(() => {
    const t = baseTex.clone();
    t.needsUpdate = true;
    t.minFilter = THREE.NearestFilter;
    t.magFilter = THREE.NearestFilter;
    return t;
  }, [baseTex]);

  useEffect(() => {
    texture.repeat.set(1 / cols, 1 / rows);
    let u = frame / cols;
    if (flipX) {
      texture.repeat.x = -1 / cols;
      u = (frame + 1) / cols;
    } else {
      texture.repeat.x = 1 / cols;
    }
    const v = (rows - 1 - row) / rows;
    texture.offset.set(u, v);
  }, [frame, row, flipX, texture, cols, rows]);

  const meshRef = useRef<THREE.Mesh>(null);
  useFrame(({ camera }) => {
    if (meshRef.current) {
      // Keep facing the camera
      meshRef.current.rotation.copy(camera.rotation);
    }
  });

  // CRITICAL FIX: To prevent clipping through ground plane, offset the mesh center vertically 
  // by half of its height scale[1]/2, so its feet rest perfectly on y = 0
  const yOffset = scale[1] / 2;

  return (
    <mesh ref={meshRef} position={[0, yOffset, 0]} scale={scale}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial 
        map={texture} 
        transparent 
        alphaTest={0.2} 
        color={color} 
        opacity={opacity} 
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

// --- Dynamic Background Elements with Parallax ---
function BackgroundScenery() {
  const mountainGroup = useRef<THREE.Group>(null);
  const cloudGroup = useRef<THREE.Group>(null);

  // Generate fixed random items
  const mountains = useMemo(() => {
    return Array.from({ length: 10 }).map((_, i) => ({
      id: i,
      x: (i * 12) - 40,
      y: 0,
      z: -12 - Math.random() * 8,
      height: 6 + Math.random() * 8,
      width: 5 + Math.random() * 6,
      color: ['#1e1b4b', '#311042', '#111827', '#0f172a'][Math.floor(Math.random() * 4)],
    }));
  }, []);

  const clouds = useMemo(() => {
    return Array.from({ length: 8 }).map((_, i) => ({
      id: i,
      x: (i * 16) - 50,
      y: 6 + Math.random() * 4,
      z: -6 - Math.random() * 6,
      scale: 1 + Math.random() * 2,
    }));
  }, []);

  useFrame((state, delta) => {
    const scrollSpeed = 2.0; // background scrolling rate
    
    if (mountainGroup.current) {
      mountainGroup.current.children.forEach((child) => {
        child.position.x -= scrollSpeed * delta;
        if (child.position.x < -60) {
          child.position.x += 120;
        }
      });
    }

    if (cloudGroup.current) {
      cloudGroup.current.children.forEach((child) => {
        child.position.x -= (scrollSpeed * 1.5) * delta;
        if (child.position.x < -60) {
          child.position.x += 120;
        }
      });
    }
  });

  return (
    <>
      <group ref={mountainGroup}>
        {mountains.map((m) => (
          <mesh key={m.id} position={[m.x, m.height / 2, m.z]}>
            <coneGeometry args={[m.width, m.height, 4]} />
            <meshBasicMaterial color={m.color} />
          </mesh>
        ))}
      </group>

      <group ref={cloudGroup}>
        {clouds.map((c) => (
          <mesh key={c.id} position={[c.x, c.y, c.z]} scale={[c.scale * 1.5, c.scale, c.scale]}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial color="#334155" transparent opacity={0.3} />
          </mesh>
        ))}
      </group>
    </>
  );
}

// --- Scrolling Endless Track Ground ---
function ScrollingGround() {
  const groundTex = useTexture('https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/ground_d1kjrx.png');

  useEffect(() => {
    if (groundTex) {
      groundTex.wrapS = THREE.RepeatWrapping;
      groundTex.wrapT = THREE.RepeatWrapping;
      groundTex.repeat.set(12, 1); // Tile a few times
      groundTex.minFilter = THREE.NearestFilter;
      groundTex.magFilter = THREE.NearestFilter;
      groundTex.needsUpdate = true;
    }
  }, [groundTex]);

  // Scroll texture offset infinitely in X direction to simulate high-speed running
  useFrame((state, delta) => {
    if (groundTex) {
      groundTex.offset.x += 2.0 * delta; // Match running speed
    }
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[100, 6]} />
      <meshStandardMaterial map={groundTex} roughness={0.9} />
    </mesh>
  );
}

// --- Main 3D Runner Logic Engine ---
interface SceneProps {
  settings: GameSettings;
  onUpdatePlayer: (p: PlayerState) => void;
  onUpdateBoss: (b: BossState) => void;
  onVictory: () => void;
  onGameOver: () => void;
  isPaused: boolean;
}

function GameScene({
  settings,
  onUpdatePlayer,
  onUpdateBoss,
  onVictory,
  onGameOver,
  isPaused
}: SceneProps) {
  const { bindings } = settings;

  const playerRef = useRef<THREE.Group>(null);
  const keysPressed = useRef<{ [key: string]: boolean }>({});

  // Core Simulation Variables (Raw high speed math)
  const engine = useRef<{
    player: PlayerState;
    obstacles: ObstacleState[];
    enemies: EnemyState[];
    items: ItemState[];
    bullets: BulletState[];
    boss: BossState;
    portal: PortalState;
    particles: VisualParticle[];
    spawnTimer: number;
    difficultyTimer: number;
    gameSpeed: number;
  }>({
    player: {
      y: 0,
      velocityY: 0,
      hp: 5,
      maxHp: 5,
      isGrounded: true,
      jumpCount: 0,
      isSliding: false,
      slideTimer: 0,
      isAttacking: false,
      attackTimer: 0,
      skillCooldown: 0,
      isInvulnerable: false,
      invulnerableTimer: 0,
      score: 0,
      distance: 0,
      actionState: 'RUN',
      shieldActive: false,
      shieldTimer: 0,
    },
    obstacles: [],
    enemies: [],
    items: [],
    bullets: [],
    boss: {
      x: 12,
      y: 2.2,
      z: 0,
      hp: 15,
      maxHp: 15,
      state: 'HOVER',
      stateTimer: 0,
      scale: 1.0,
      isActive: false,
      isDead: false,
      deathTimer: 0,
    },
    portal: {
      x: 15,
      y: 0.1,
      active: false,
    },
    particles: [],
    spawnTimer: 0,
    difficultyTimer: 0,
    gameSpeed: 8.5,
  });

  // Track state output regularly for visual rendering
  const [uiState, setUiState] = useState({
    playerY: 0,
    obstacles: [] as ObstacleState[],
    enemies: [] as EnemyState[],
    items: [] as ItemState[],
    bullets: [] as BulletState[],
    portal: { x: 15, y: 0.1, active: false } as PortalState,
    particles: [] as VisualParticle[],
    playerFrame: 0,
    playerRow: 0,
    playerIsSliding: false,
  });

  const triggerAction = (actionName: string) => {
    if (isPaused) return;
    const p = engine.current.player;

    if (actionName === 'jump' && p.jumpCount < 2 && !p.isSliding) {
      sound.playJump();
      p.velocityY = 13.5;
      p.jumpCount += 1;
      p.isGrounded = false;
      p.actionState = 'JUMP';

      // Add cloud jump particle puff
      spawnJumpPuff(p.y);
    }

    // Slide Logic
    if (actionName === 'slide' && p.isGrounded && !p.isSliding) {
      sound.playSlide();
      p.isSliding = true;
      p.slideTimer = 0.6; // 0.6 seconds slide duration
      p.actionState = 'SLIDE';
    }

    // Shoot Bullet
    if (actionName === 'attack' && !p.isAttacking) {
      sound.playAttack();
      p.isAttacking = true;
      p.attackTimer = 0.18; // shoot animation speed limit

      // Spawn rapid bullet
      const bulletY = p.isSliding ? 0.5 : 1.1;
      engine.current.bullets.push({
        id: Math.random().toString(),
        x: -3.5, // slightly in front of player
        y: p.y + bulletY,
        z: 0,
        vx: 24.0,
        vy: 0,
        isEnemy: false,
      });

      // Small muzzle flash sparks
      spawnSparks(-3.5, p.y + bulletY, '#fbbf24', 4);
    }

    // Cleansing Burst Skill
    if (actionName === 'skill' && p.skillCooldown <= 0) {
      sound.playSkill();
      p.skillCooldown = 1.0; // Starts cooldown
      p.shieldActive = true;
      p.shieldTimer = 3.5; // 3.5 seconds protective energy shield

      // Clear all obstacles & enemies currently on screen with giant explosion!
      engine.current.obstacles.forEach((obs) => {
        if (obs.x < 15 && obs.x > -15) {
          obs.isBroken = true;
          spawnSparks(obs.x, obs.y + 0.5, '#c084fc', 8);
        }
      });

      engine.current.enemies.forEach((en) => {
        if (en.x < 15 && en.x > -15 && !en.isDead) {
          damageEnemy(en, 5);
        }
      });

      // Major flash particles
      for (let i = 0; i < 20; i++) {
        const angle = Math.random() * Math.PI * 2;
        const sp = 4 + Math.random() * 5;
        engine.current.particles.push({
          id: Math.random().toString(),
          x: -4.0,
          y: p.y + 1.0,
          z: 0,
          vx: Math.cos(angle) * sp,
          vy: Math.sin(angle) * sp,
          vz: (Math.random() - 0.5) * 2,
          color: '#e9d5ff',
          size: 0.15 + Math.random() * 0.15,
          life: 0.5 + Math.random() * 0.4,
          maxLife: 0.9,
        });
      }
    }
  };

  // Bind Keyboard Inputs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      let key = e.key;
      if (key.length === 1) key = key.toLowerCase();
      keysPressed.current[key] = true;

      if (isPaused) return;

      const keyLower = key.toLowerCase();
      const bindJump = bindings.jump.toLowerCase();
      const bindSlide = bindings.slide.toLowerCase();
      const bindAttack = bindings.attack.toLowerCase();
      const bindSkill = bindings.skill.toLowerCase();

      if (keyLower === bindJump || keyLower === 'arrowup') {
        triggerAction('jump');
      } else if (keyLower === bindSlide || keyLower === 'arrowdown') {
        triggerAction('slide');
      } else if (keyLower === bindAttack) {
        triggerAction('attack');
      } else if (keyLower === bindSkill) {
        triggerAction('skill');
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      let key = e.key;
      if (key.length === 1) key = key.toLowerCase();
      keysPressed.current[key] = false;
    };

    const handleCustomAction = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      triggerAction(customEvent.detail);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('trigger-game-action', handleCustomAction);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('trigger-game-action', handleCustomAction);
    };
  }, [bindings, isPaused]);

  // --- Helper to Spawn Spark Particles ---
  const spawnSparks = (x: number, y: number, color: string, count = 6) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.random() - 0.5) * Math.PI * 2;
      const speed = 3 + Math.random() * 5;
      engine.current.particles.push({
        id: Math.random().toString(),
        x,
        y,
        z: (Math.random() - 0.5) * 0.5,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + 2,
        vz: (Math.random() - 0.5) * 3,
        color,
        size: 0.12 + Math.random() * 0.12,
        life: 0.3 + Math.random() * 0.3,
        maxLife: 0.6,
      });
    }
  };

  // --- Particle cloud effect for jumping ---
  const spawnJumpPuff = (y: number) => {
    for (let i = 0; i < 5; i++) {
      engine.current.particles.push({
        id: Math.random().toString(),
        x: -4.0 + (Math.random() - 0.5) * 0.8,
        y: y + 0.1,
        z: (Math.random() - 0.5) * 0.5,
        vx: -2.0 - Math.random() * 3.0,
        vy: Math.random() * 2.0,
        vz: 0,
        color: '#e2e8f0',
        size: 0.2 + Math.random() * 0.15,
        life: 0.4,
        maxLife: 0.4,
      });
    }
  };

  // --- Take Damage Logic (Energy reduction) ---
  const damagePlayer = () => {
    const p = engine.current.player;
    if (p.isInvulnerable || p.shieldActive || isPaused) return;

    p.hp -= 1;
    p.isInvulnerable = true;
    p.invulnerableTimer = 1.5; // 1.5 seconds invincibility frame
    sound.playHurt();

    // Damage indicator effect
    spawnSparks(-4.0, p.y + 1.0, '#f87171', 12);

    if (p.hp <= 0) {
      sound.playGameOver();
      onGameOver();
    }
  };

  // --- Damage Enemy ---
  const damageEnemy = (en: EnemyState, dmg = 1) => {
    if (en.isDead) return;
    en.hp -= dmg;
    en.flashTimer = 0.15;
    sound.playEnemyHit();

    spawnSparks(en.x, en.y + 0.6, '#f43f5e', 4);

    if (en.hp <= 0) {
      en.isDead = true;
      en.deathTimer = 0.6;
      en.isKnockedOut = true;
      en.knockbackX = 10.0;
      en.knockbackY = 8.0;
      sound.playEnemyKilled();
      engine.current.player.score += 50; // Get points!

      spawnSparks(en.x, en.y + 0.5, '#ffffff', 8);

      // Chance to drop Potion or Coin
      if (Math.random() < 0.3) {
        engine.current.items.push({
          id: Math.random().toString(),
          x: en.x,
          y: 0.5,
          z: 0,
          type: 'POTION',
          collected: false,
        });
      } else if (Math.random() < 0.6) {
        engine.current.items.push({
          id: Math.random().toString(),
          x: en.x,
          y: 0.5,
          z: 0,
          type: 'COIN',
          collected: false,
        });
      }
    }
  };

  // --- Frame Loop Simulator ---
  useFrame((state, delta) => {
    if (isPaused) return;

    const dt = Math.min(delta, 0.1);
    const p = engine.current.player;
    const b = engine.current.boss;

    // Incremental progress distance & score
    p.distance += engine.current.gameSpeed * dt * 0.5;
    p.score += Math.floor(dt * 10);

    // 1. Player Jump Physics
    if (!p.isGrounded) {
      p.velocityY += -35.0 * dt; // Gravity
      p.y += p.velocityY * dt;

      if (p.y <= 0) {
        p.y = 0;
        p.velocityY = 0;
        p.isGrounded = true;
        p.jumpCount = 0;
        p.actionState = 'RUN';
      }
    }

    // 2. Timers
    if (p.isInvulnerable) {
      p.invulnerableTimer -= dt;
      if (p.invulnerableTimer <= 0) p.isInvulnerable = false;
    }

    if (p.shieldActive) {
      p.shieldTimer -= dt;
      if (p.shieldTimer <= 0) p.shieldActive = false;
    }

    if (p.isAttacking) {
      p.attackTimer -= dt;
      if (p.attackTimer <= 0) p.isAttacking = false;
    }

    if (p.isSliding) {
      p.slideTimer -= dt;
      if (p.slideTimer <= 0) {
        p.isSliding = false;
        p.actionState = 'RUN';
      } else {
        p.actionState = 'SLIDE';
      }
    }

    if (p.skillCooldown > 0) {
      p.skillCooldown -= dt * 0.2; // 5-second cooldown
    }

    onUpdatePlayer({ ...p });

    // 3. Spawning System (Potions, Obstacles, Coins)
    if (!b.isActive && !engine.current.portal.active) {
      engine.current.spawnTimer -= dt;
      if (engine.current.spawnTimer <= 0) {
        // Spawn every 1.2 to 2.2 seconds based on speed
        engine.current.spawnTimer = 1.0 + Math.random() * 1.2;

        const roll = Math.random();

        // Check if distance has crossed Boss spawn point (1000m)
        if (p.distance >= 1000) {
          b.isActive = true;
          sound.playBossSpawn();
        } 
        // 60% chance spawn obstacle/hazard
        else if (roll < 0.5) {
          const obsTypes: Array<'SPIKE' | 'WALL' | 'HANGING' | 'CRATE'> = ['SPIKE', 'HANGING', 'WALL', 'CRATE'];
          const type = obsTypes[Math.floor(Math.random() * obsTypes.length)];

          let oY = 0;
          let oW = 1.0;
          let oH = 1.0;
          let oHP = 1;

          if (type === 'HANGING') {
            oY = 0.9; // Lowered to force player to slide (standing height is 1.6, sliding height is 0.6)
            oW = 1.2;
            oH = 1.4;
          } else if (type === 'WALL') {
            oY = 0;
            oW = 1.2;
            oH = 2.4;
            oHP = 3; // Bullet breakable
          } else if (type === 'CRATE') {
            oY = 0;
            oW = 1.0;
            oH = 1.0;
            oHP = 1;
          }

          engine.current.obstacles.push({
            id: Math.random().toString(),
            x: 16.0,
            y: oY,
            z: 0,
            type,
            width: oW,
            height: oH,
            hp: oHP,
            isBroken: false,
          });
        } 
        // 25% chance spawn walkers/flyers enemy wave
        else if (roll < 0.75) {
          const isFlyer = Math.random() < 0.4;
          engine.current.enemies.push({
            id: Math.random().toString(),
            x: 16.0,
            y: isFlyer ? 1.6 : 0,
            z: 0,
            hp: isFlyer ? 1 : 2,
            maxHp: isFlyer ? 1 : 2,
            speed: 3.5 + Math.random() * 2.0,
            type: isFlyer ? 'FLYER' : 'WALKER',
            isDead: false,
            deathTimer: 0,
            flashTimer: 0,
            isKnockedOut: false,
            knockbackX: 0,
            knockbackY: 0,
          });
        } 
        // 25% coin flow or health potions
        else {
          const type = Math.random() < 0.15 ? 'POTION' : 'COIN';
          const height = 0.5 + Math.random() * 1.5;
          // Spawn three coins in a row
          for (let j = 0; j < 3; j++) {
            engine.current.items.push({
              id: Math.random().toString(),
              x: 16.0 + j * 1.5,
              y: height,
              z: 0,
              type,
              collected: false,
            });
          }
        }
      }
    }

    // 4. Update Bullets mechanics
    engine.current.bullets.forEach((bullet) => {
      bullet.x += bullet.vx * dt;
      bullet.y += bullet.vy * dt;

      // Check bullet collisions with Obstacles/Enemies
      if (!bullet.isEnemy) {
        // Player bullet
        engine.current.obstacles.forEach((obs) => {
          if (obs.isBroken) return;
          const dist = Math.hypot(obs.x - bullet.x, obs.y + obs.height/2 - bullet.y);
          if (dist < (obs.width + 0.4)) {
            // Hit obstacle!
            bullet.x = 999; // destroy bullet
            if (obs.type === 'CRATE' || obs.type === 'WALL') {
              obs.hp -= 1;
              sound.playEnemyHit();
              spawnSparks(obs.x, bullet.y, '#f59e0b', 4);
              if (obs.hp <= 0) {
                obs.isBroken = true;
                p.score += 30;
                spawnSparks(obs.x, obs.y + 0.5, '#f59e0b', 8);
              }
            }
          }
        });

        engine.current.enemies.forEach((en) => {
          if (en.isDead) return;
          const dist = Math.hypot(en.x - bullet.x, en.y + 0.6 - bullet.y);
          if (dist < 1.0) {
            bullet.x = 999; // destroy bullet
            damageEnemy(en, 1);
          }
        });

        // Hit Boss
        if (b.isActive && !b.isDead) {
          const dist = Math.hypot(b.x - bullet.x, b.y + 1.0 - bullet.y);
          if (dist < 2.0) {
            bullet.x = 999;
            b.hp -= 1;
            b.scale = 1.35; // boss scale bump
            sound.playEnemyHit();
            spawnSparks(b.x, bullet.y, '#f43f5e', 6);

            if (b.hp <= 0) {
              b.isDead = true;
              b.deathTimer = 2.0;
              sound.playExplosion();
              spawnSparks(b.x, b.y + 1.5, '#ffffff', 20);
            }
            onUpdateBoss({ ...b });
          }
        }
      } else {
        // Enemy/Boss bullet (moving leftward)
        const dist = Math.hypot(-4.0 - bullet.x, p.y + 0.8 - bullet.y);
        // Player height bounding box changes if sliding!
        const playerHeight = p.isSliding ? 0.6 : 1.6;
        if (bullet.x < -3.5 && bullet.x > -4.5 && bullet.y <= (p.y + playerHeight) && bullet.y >= p.y) {
          bullet.x = -999; // destroy bullet
          damagePlayer();
        }
      }
    });
    // Remove bullets off limits
    engine.current.bullets = engine.current.bullets.filter(b => b.x < 20 && b.x > -20);

    // 5. Update Obstacles mechanics (Move left)
    engine.current.obstacles.forEach((obs) => {
      obs.x -= engine.current.gameSpeed * dt;

      // Collision checks with Player at X = -4
      if (!obs.isBroken) {
        const playerHeight = p.isSliding ? 0.6 : 1.6;
        // Simple overlapping bounding box
        const xDist = Math.abs(obs.x - (-4.0));
        if (xDist < (obs.width / 2 + 0.5)) {
          // Horizontal overlap!
          // Vertical overlap:
          const playerBottom = p.y;
          const playerTop = p.y + playerHeight;
          const obsBottom = obs.y;
          const obsTop = obs.y + obs.height;

          if (playerBottom < obsTop && playerTop > obsBottom) {
            // Hit!
            if (obs.type === 'CRATE') {
              // break directly
              obs.isBroken = true;
              damagePlayer();
            } else {
              // hard walls / spikes
              damagePlayer();
            }
          }
        }
      }
    });
    engine.current.obstacles = engine.current.obstacles.filter(obs => obs.x > -18);

    // 6. Update Enemies mechanics (Move left)
    engine.current.enemies.forEach((en) => {
      if (en.isDead) {
        en.deathTimer -= dt;
        if (en.isKnockedOut) {
          en.x -= en.knockbackX * dt;
          en.y += en.knockbackY * dt;
          en.knockbackY -= 15.0 * dt; // gravity arc
        }
        return;
      }

      // regular move speed
      en.x -= (engine.current.gameSpeed + 2.0) * dt;
      if (en.flashTimer > 0) en.flashTimer -= dt;

      // Collides with player
      const xDist = Math.abs(en.x - (-4.0));
      if (xDist < 1.0) {
        const playerHeight = p.isSliding ? 0.6 : 1.6;
        const playerBottom = p.y;
        const playerTop = p.y + playerHeight;
        const enBottom = en.y;
        const enTop = en.y + 1.2;

        if (playerBottom < enTop && playerTop > enBottom) {
          damagePlayer();
          damageEnemy(en, 2); // break enemy too!
        }
      }
    });
    engine.current.enemies = engine.current.enemies.filter(en => en.x > -18 && (en.y > -2));

    // 7. Update Floating Items mechanics
    engine.current.items.forEach((item) => {
      item.x -= engine.current.gameSpeed * dt;

      // Colllides with player
      const dist = Math.hypot(item.x - (-4.0), item.y - (p.y + 0.8));
      if (dist < 1.4 && !item.collected) {
        item.collected = true;
        sound.playCollect();

        if (item.type === 'POTION') {
          p.hp = Math.min(p.maxHp, p.hp + 1);
          p.score += 100;
          spawnSparks(-4.0, p.y + 0.8, '#22c55e', 8); // Green sparks
        } else {
          p.score += 200;
          spawnSparks(-4.0, p.y + 0.8, '#eab308', 6); // Golden coin chimes
        }
      }
    });
    engine.current.items = engine.current.items.filter(i => i.x > -18 && !i.collected);

    // 8. Boss Behavior & Attacks
    if (b.isActive && !b.isDead) {
      b.stateTimer -= dt;
      if (b.stateTimer <= 0) {
        // Transition Boss states
        const states: Array<'HOVER' | 'DASH' | 'PRE_ATTACK'> = ['HOVER', 'DASH', 'PRE_ATTACK'];
        b.state = states[Math.floor(Math.random() * states.length)];
        b.stateTimer = 1.5 + Math.random() * 1.5;

        if (b.state === 'DASH') {
          b.stateTimer = 1.0;
        }
      }

      // Smooth Hover movement near right of screen
      let targetY = 2.5 + Math.sin(state.clock.getElapsedTime() * 4) * 0.8;
      let targetX = 6.0;

      if (b.state === 'DASH') {
        targetX = 2.0; // flies closer
        targetY = 1.2; // flies lower
      } else if (b.state === 'PRE_ATTACK') {
        b.scale = 1.0 + Math.sin(state.clock.getElapsedTime() * 20) * 0.15;
        
        // Shoot Fireball
        if (b.stateTimer < 0.1 && b.stateTimer > 0) {
          b.state = 'ATTACK';
          b.stateTimer = 0.8;
          sound.playBossShoot();

          // Spawn 2 rapid homing low/high fireballs
          engine.current.bullets.push({
            id: Math.random().toString(),
            x: b.x - 1.5,
            y: 0.5, // Low fireball, must jump!
            z: 0,
            vx: -15.0,
            vy: 0,
            isEnemy: true,
          });

          engine.current.bullets.push({
            id: Math.random().toString(),
            x: b.x - 1.5,
            y: 1.1, // High fireball, lowered so you must slide to dodge!
            z: 0,
            vx: -15.0,
            vy: 0,
            isEnemy: true,
          });

          spawnSparks(b.x - 1.5, 1.3, '#f97316', 10);
        }
      } else {
        b.scale = 1.0;
      }

      // Lerp boss coordinates
      b.x += (targetX - b.x) * 0.05;
      b.y += (targetY - b.y) * 0.05;

      onUpdateBoss({ ...b });
    }

    if (b.isActive && b.isDead) {
      b.deathTimer -= dt;
      b.y += 1.5 * dt; // hover upward to heaven
      b.scale = Math.max(0, b.scale - dt * 0.5);

      if (b.deathTimer <= 0) {
        b.isActive = false;
        // Spawn escape Warp Portal!
        engine.current.portal.active = true;
        engine.current.portal.x = 5.0; // position portal on ahead track
        sound.playVictory();
      }
    }

    // 9. Particles physics tick
    engine.current.particles.forEach((p) => {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
    });
    engine.current.particles = engine.current.particles.filter(p => p.life > 0);

    // 10. Portal Warp entry
    if (engine.current.portal.active) {
      engine.current.portal.x -= engine.current.gameSpeed * dt * 0.5;
      if (engine.current.portal.x <= -4.0) {
        engine.current.portal.active = false;
        onVictory();
      }
    }

    // --- Dynamic Sprite Frame cycle rate ---
    const runningAnimSpeed = 12;
    let frameIdx = Math.floor(state.clock.getElapsedTime() * runningAnimSpeed) % 4;
    let rowIdx = 1; // Running row

    if (!p.isGrounded) {
      rowIdx = 0; // Standing row frame 0
      frameIdx = 0;
    } else if (p.isSliding) {
      rowIdx = 3; // Dance/slide row
      frameIdx = 2; // custom sliding sliding pose
    } else if (p.isAttacking) {
      rowIdx = 2; // Shoot row
      frameIdx = Math.floor(state.clock.getElapsedTime() * 18) % 4;
    }

    // Sync all simulations to React state for Rendering loop
    setUiState({
      playerY: p.y,
      obstacles: [...engine.current.obstacles],
      enemies: [...engine.current.enemies],
      items: [...engine.current.items],
      bullets: [...engine.current.bullets],
      portal: { ...engine.current.portal },
      particles: [...engine.current.particles],
      playerFrame: frameIdx,
      playerRow: rowIdx,
      playerIsSliding: p.isSliding,
    });
  });

  const clock = useRef<THREE.Clock>(new THREE.Clock());

  return (
    <>
      {/* Dynamic Ambient lighting */}
      <ambientLight intensity={1.1} />
      <directionalLight position={[4, 10, 6]} intensity={1.4} castShadow />

      {/* Repeating side-scrolling ground texture */}
      <ScrollingGround />

      {/* Endless distant mountains & floating clouds with Parallax */}
      <BackgroundScenery />

      {/* Track boundary guidelines (Neon glow) */}
      <gridHelper args={[100, 10, '#312e81', '#1e1b4b']} position={[0, 0.01, 0]} />

      {/* PLAYER COMPONENT WITH SOLID FOOT COORD (y = 0) */}
      <group position={[-4.0, uiState.playerY, 0]}>
        <BillboardSprite
          url="https://raw.githubusercontent.com/banyapon/banyapon.github.io/refs/heads/main/studio/images/player.png"
          cols={4}
          rows={4}
          frame={uiState.playerFrame}
          row={uiState.playerRow}
          flipX={false}
          scale={uiState.playerIsSliding ? [2.2, 1.1, 1] : [2.2, 2.2, 1]}
          color={engine.current.player.isInvulnerable ? '#ff8888' : '#ffffff'}
          opacity={engine.current.player.isInvulnerable ? 0.6 : 1.0}
        />

        {/* Energy Shield Visual Sphere */}
        {engine.current.player.shieldActive && (
          <mesh position={[0, 1.1, 0]}>
            <sphereGeometry args={[1.5, 16, 16]} />
            <meshBasicMaterial color="#d8b4fe" transparent opacity={0.35} wireframe />
          </mesh>
        )}

        {/* Soft shadow below feet */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <planeGeometry args={[1.3, 1.3]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.4} />
        </mesh>
      </group>

      {/* OBSTACLES LIST */}
      {uiState.obstacles.map((obs) => {
        if (obs.isBroken) return null;

        // Determine look of spike, wall, hanging ceiling, or box
        let obsColor = '#f59e0b';
        let scale: [number, number, number] = [obs.width, obs.height, 1];

        if (obs.type === 'SPIKE') {
          // Spike Cone Mesh
          return (
            <mesh key={obs.id} position={[obs.x, obs.height / 2, obs.z]}>
              <coneGeometry args={[obs.width / 2, obs.height, 16]} />
              <meshStandardMaterial color="#9133ff" roughness={0.5} metalness={0.8} />
            </mesh>
          );
        } else if (obs.type === 'HANGING') {
          // low ceiling hanging block
          return (
            <mesh key={obs.id} position={[obs.x, obs.y + obs.height / 2, obs.z]}>
              <boxGeometry args={[obs.width, obs.height, 1.5]} />
              <meshStandardMaterial color="#ec4899" roughness={0.7} />
            </mesh>
          );
        } else if (obs.type === 'WALL') {
          // tall breakable wall barrier
          return (
            <mesh key={obs.id} position={[obs.x, obs.y + obs.height / 2, obs.z]}>
              <boxGeometry args={[obs.width, obs.height, 1.2]} />
              <meshStandardMaterial color="#6366f1" roughness={0.9} />
            </mesh>
          );
        } else {
          // Crate box
          return (
            <mesh key={obs.id} position={[obs.x, obs.y + obs.height / 2, obs.z]}>
              <boxGeometry args={[obs.width, obs.height, obs.width]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.8} />
            </mesh>
          );
        }
      })}

      {/* ENEMIES LIST */}
      {uiState.enemies.map((en) => {
        const speedMultiplier = en.type === 'FLYER' ? 12 : 7;
        const eFrame = Math.floor(clock.current.getElapsedTime() * speedMultiplier) % 4;
        const eRow = en.type === 'WALKER' ? 1 : 0;

        return (
          <group key={en.id} position={[en.x, en.y, en.z]}>
            <BillboardSprite
              url="https://raw.githubusercontent.com/banyapon/banyapon.github.io/refs/heads/main/studio/images/enemy.png"
              cols={4}
              rows={2}
              frame={eFrame}
              row={eRow}
              flipX={true} // Default facing left towards runner
              color={en.flashTimer > 0 ? '#ff3333' : '#ffffff'}
              scale={[2.0, 2.0, 1]}
            />
            {/* Ground shadow decal */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
              <planeGeometry args={[1.1, 1.1]} />
              <meshBasicMaterial color="#000000" transparent opacity={0.3} />
            </mesh>
          </group>
        );
      })}

      {/* FLOATING POTIONS AND COINS */}
      {uiState.items.map((item) => (
        <group key={item.id} position={[item.x, item.y, item.z]}>
          {item.type === 'POTION' ? (
            <BillboardSprite
              url="https://raw.githubusercontent.com/banyapon/banyapon.github.io/refs/heads/main/studio/images/potion.png"
              cols={1}
              rows={1}
              frame={0}
              row={0}
              flipX={false}
              scale={[1.1, 1.1, 1]}
            />
          ) : (
            // Golden Coin / Gem Sphere mesh
            <mesh rotation={[0, clock.current.getElapsedTime() * 4, 0]}>
              <cylinderGeometry args={[0.3, 0.3, 0.08, 16]} />
              <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.1} />
            </mesh>
          )}
          {/* Item halo ring effect */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]}>
            <ringGeometry args={[0.4, 0.5, 16]} />
            <meshBasicMaterial color={item.type === 'POTION' ? '#22c55e' : '#eab308'} transparent opacity={0.4} />
          </mesh>
        </group>
      ))}

      {/* FLYING BULLETS (PLAYER AND BOSS) */}
      {uiState.bullets.map((b) => (
        <mesh key={b.id} position={[b.x, b.y, b.z]}>
          <sphereGeometry args={[b.isEnemy ? 0.3 : 0.15, 8, 8]} />
          <meshBasicMaterial color={b.isEnemy ? '#ef4444' : '#eab308'} />
        </mesh>
      ))}

      {/* GIANT BOSS CALAMITY */}
      {engine.current.boss.isActive && (
        <group position={[engine.current.boss.x, engine.current.boss.y, engine.current.boss.z]}>
          <BillboardSprite
            url="https://res.cloudinary.com/dsucg33fv/image/upload/v1782709455/boss_e8jti1.png"
            cols={4}
            rows={2}
            frame={Math.floor(clock.current.getElapsedTime() * 8) % 4}
            row={engine.current.boss.state === 'DASH' ? 1 : 0}
            flipX={true}
            scale={[3.8 * engine.current.boss.scale, 3.8 * engine.current.boss.scale, 1]}
            color={engine.current.boss.isDead ? '#ef4444' : '#ffffff'}
          />
          {/* Ground Projection Shadow */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -engine.current.boss.y + 0.01, 0]}>
            <planeGeometry args={[2.4, 2.4]} />
            <meshBasicMaterial color="#000000" transparent opacity={0.45} />
          </mesh>
        </group>
      )}

      {/* VISUAL particles SPARK FLURRIES */}
      {uiState.particles.map((p) => (
        <mesh key={p.id} position={[p.x, p.y, p.z]}>
          <sphereGeometry args={[p.size, 6, 6]} />
          <meshBasicMaterial color={p.color} transparent opacity={p.life / p.maxLife} />
        </mesh>
      ))}

      {/* VICTORY PORTAL GATE */}
      {uiState.portal.active && (
        <group position={[uiState.portal.x, uiState.portal.y, 0]}>
          {/* Outer glowing cyan ring */}
          <mesh rotation={[0, clock.current.getElapsedTime() * 2, 0]}>
            <torusGeometry args={[1.5, 0.12, 16, 100]} />
            <meshBasicMaterial color="#22d3ee" />
          </mesh>
          {/* Inside Swirl plane */}
          <mesh position={[0, 0, -0.05]}>
            <sphereGeometry args={[1.4, 32, 32]} />
            <meshBasicMaterial color="#0891b2" transparent opacity={0.4} wireframe />
          </mesh>
        </group>
      )}
    </>
  );
}

// --- MAIN CANVAS CONTAINER COMPONENT ---
interface GameCanvasProps {
  settings: GameSettings;
  onUpdatePlayer: (p: PlayerState) => void;
  onUpdateBoss: (b: BossState) => void;
  onVictory: () => void;
  onGameOver: () => void;
  isPaused: boolean;
}

export default function GameCanvas(props: GameCanvasProps) {
  return (
    <div className="w-full h-screen bg-slate-950 relative" id="canvas-view-container">
      <Canvas camera={{ position: [0, 2.8, 8], fov: 42 }}>
        <React.Suspense fallback={null}>
          <GameScene {...props} />
        </React.Suspense>
      </Canvas>
    </div>
  );
}
