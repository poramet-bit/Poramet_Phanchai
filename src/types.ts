export interface KeyBindings {
  jump: string;
  slide: string;
  attack: string;
  skill: string;
}

export interface GameSettings {
  bindings: KeyBindings;
  soundVolume: number;
}

export type GamePhase = 'MENU' | 'PLAYING' | 'GAMEOVER' | 'ENDING';

export interface PlayerState {
  y: number;
  velocityY: number;
  hp: number;
  maxHp: number;
  isGrounded: boolean;
  jumpCount: number;
  isSliding: boolean;
  slideTimer: number;
  isAttacking: boolean;
  attackTimer: number;
  skillCooldown: number;
  isInvulnerable: boolean;
  invulnerableTimer: number;
  score: number;
  distance: number;
  actionState: 'RUN' | 'JUMP' | 'SLIDE' | 'SHOOT';
  shieldActive: boolean;
  shieldTimer: number;
}

export type ObstacleType = 'SPIKE' | 'WALL' | 'HANGING' | 'CRATE';

export interface ObstacleState {
  id: string;
  x: number;
  y: number;
  z: number;
  type: ObstacleType;
  width: number;
  height: number;
  hp: number; // Breakable crates have hp
  isBroken: boolean;
}

export interface EnemyState {
  id: string;
  x: number;
  y: number;
  z: number;
  hp: number;
  maxHp: number;
  speed: number;
  type: 'WALKER' | 'FLYER';
  isDead: boolean;
  deathTimer: number;
  flashTimer: number;
  isKnockedOut: boolean;
  knockbackX: number;
  knockbackY: number;
}

export interface BossState {
  x: number;
  y: number;
  z: number;
  hp: number;
  maxHp: number;
  state: 'HOVER' | 'DASH' | 'PRE_ATTACK' | 'ATTACK';
  stateTimer: number;
  scale: number;
  isActive: boolean;
  isDead: boolean;
  deathTimer: number;
}

export interface BulletState {
  id: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  isEnemy: boolean;
}

export interface ItemState {
  id: string;
  x: number;
  y: number;
  z: number;
  type: 'POTION' | 'COIN';
  collected: boolean;
}

export interface PortalState {
  x: number;
  y: number;
  active: boolean;
}
