import { ManhwaPanel, DialogBubble } from '../types';

export function generatePanelSvgDataUrl(
  panelIndex: number,
  totalPanels: number,
  theme: 'dark-action' | 'bright-fantasy' | 'system-blue' | 'dungeon-purple' | 'golden-awakening' | 'romantic-pastel' | 'comedy-vibrant',
  title: string,
  headline: string,
  subText: string
): string {
  const isDark = theme === 'dark-action' || theme === 'dungeon-purple' || theme === 'system-blue';
  const color1 = theme === 'dark-action' ? '#0f172a' : theme === 'bright-fantasy' ? '#1e1b4b' : theme === 'system-blue' ? '#031633' : theme === 'golden-awakening' ? '#291b00' : '#090514';
  const color2 = theme === 'dark-action' ? '#020617' : theme === 'bright-fantasy' ? '#312e81' : theme === 'system-blue' ? '#0b2046' : theme === 'golden-awakening' ? '#78350f' : '#1e1b4b';
  const accent = theme === 'system-blue' ? '#38bdf8' : theme === 'golden-awakening' ? '#f59e0b' : theme === 'dungeon-purple' ? '#a855f7' : '#06b6d4';

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
      <defs>
        <linearGradient id="panelGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${color1}"/>
          <stop offset="100%" stop-color="${color2}"/>
        </linearGradient>
        <radialGradient id="panelGlow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.5"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="800" height="1000" fill="url(#panelGrad)"/>
      <rect width="800" height="1000" fill="url(#panelGlow)"/>

      <!-- Stylized Graphic Elements -->
      <circle cx="400" cy="450" r="160" fill="none" stroke="${accent}" stroke-width="3" stroke-dasharray="10,6" opacity="0.7"/>
      <circle cx="400" cy="450" r="120" fill="#0b0f19" opacity="0.85"/>
      <polygon points="400,340 430,430 520,430 450,480 480,560 400,510 320,560 350,480 280,430 370,430" fill="${accent}" opacity="0.3"/>

      <!-- Panel Badge -->
      <rect x="50" y="50" width="160" height="36" rx="18" fill="#030712" stroke="${accent}" stroke-width="2"/>
      <text x="130" y="74" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="bold" fill="${accent}">PANEL ${panelIndex} / ${totalPanels}</text>

      <!-- Manhwa Title & Scene Headline -->
      <text x="400" y="390" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="18" font-weight="bold" fill="${accent}" letter-spacing="4">${escapeXml(title).toUpperCase()}</text>
      <text x="400" y="460" text-anchor="middle" font-family="system-ui, sans-serif" font-size="34" font-weight="900" fill="#ffffff">${escapeXml(headline)}</text>
      <text x="400" y="505" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="500" fill="#cbd5e1">${escapeXml(subText)}</text>

      <!-- Dynamic Action Line Accents -->
      <line x1="100" y1="200" x2="700" y2="800" stroke="${accent}" stroke-width="2" opacity="0.3"/>
      <line x1="700" y1="200" x2="100" y2="800" stroke="${accent}" stroke-width="2" opacity="0.3"/>

      <!-- Footer Branding -->
      <text x="400" y="930" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" fill="#64748b">ManhwaVerse Creator Studio</text>
    </svg>
  `;

  return createSVGDataUrl(svg);
}

export function createSVGDataUrl(svgString: string): string {
  const encoded = encodeURIComponent(svgString)
    .replace(/'/g, '%27')
    .replace(/"/g, '%22');
  return `data:image/svg+xml;charset=utf-8,${encoded}`;
}

export function generateDynamicChapterPanels(
  manhwaTitle: string,
  chapterNumber: number,
  genre: string,
  totalPanels: number = 8
): ManhwaPanel[] {
  const isAction = genre.toLowerCase().includes('action') || genre.toLowerCase().includes('hunter') || genre.toLowerCase().includes('martial');
  const isRomance = genre.toLowerCase().includes('romance') || genre.toLowerCase().includes('drama');
  const isComedy = genre.toLowerCase().includes('comedy');

  const panels: ManhwaPanel[] = [];

  // 1. Chapter Title Splash Panel
  const splashSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1100" width="800" height="1100">
      <defs>
        <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0f172a" />
          <stop offset="50%" stop-color="#1e1b4b" />
          <stop offset="100%" stop-color="#020617" />
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="40%" r="50%">
          <stop offset="0%" stop-color="#6366f1" stop-opacity="0.6"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
        <filter id="shadow">
          <feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="#000" flood-opacity="0.8"/>
        </filter>
      </defs>
      <rect width="800" height="1100" fill="url(#bgGrad)" />
      <rect width="800" height="1100" fill="url(#glow)" />
      
      <!-- Energy lines -->
      <path d="M0,300 Q400,200 800,400" stroke="#818cf8" stroke-width="2" stroke-opacity="0.3" fill="none"/>
      <path d="M0,450 Q300,550 800,350" stroke="#c084fc" stroke-width="3" stroke-opacity="0.4" fill="none"/>
      <path d="M100,0 L700,1100" stroke="#38bdf8" stroke-width="1.5" stroke-opacity="0.2" stroke-dasharray="10,15" fill="none"/>
      
      <!-- Center Emblem -->
      <circle cx="400" cy="450" r="180" fill="#1e1b4b" stroke="#6366f1" stroke-width="4" filter="url(#shadow)"/>
      <circle cx="400" cy="450" r="160" fill="none" stroke="#a855f7" stroke-width="2" stroke-dasharray="8,6"/>
      <polygon points="400,310 440,430 560,430 460,500 500,620 400,540 300,620 340,500 240,430 360,430" fill="#4f46e5" opacity="0.4"/>
      
      <!-- Title & Chapter Typography -->
      <text x="400" y="390" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="20" font-weight="bold" fill="#38bdf8" letter-spacing="6">WEBTOON EXCLUSIVE</text>
      <text x="400" y="460" text-anchor="middle" font-family="system-ui, sans-serif" font-size="44" font-weight="900" fill="#ffffff" filter="url(#shadow)">${escapeXml(manhwaTitle)}</text>
      <text x="400" y="520" text-anchor="middle" font-family="system-ui, sans-serif" font-size="28" font-weight="bold" fill="#a855f7" letter-spacing="4">EPISODE ${chapterNumber}</text>
      
      <!-- Status Badge -->
      <rect x="280" y="680" width="240" height="44" rx="22" fill="#312e81" stroke="#818cf8" stroke-width="2"/>
      <text x="400" y="708" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="600" fill="#e0e7ff">SCROLL TO BEGIN ↓</text>
    </svg>
  `;

  panels.push({
    id: `panel-${chapterNumber}-1`,
    panelNumber: 1,
    imageUrl: createSVGDataUrl(splashSvg),
    caption: `${manhwaTitle} - Episode ${chapterNumber} begins.`,
    theme: 'dark-action',
    artStyle: {
      gradient: 'from-slate-900 via-indigo-950 to-black',
      headline: `Episode ${chapterNumber}`,
      subText: 'The awakening begins now'
    }
  });

  // 2. Setting / Atmosphere Panel
  const atmosphereSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 950" width="800" height="950">
      <defs>
        <linearGradient id="dungeonGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#020617" />
          <stop offset="60%" stop-color="#1e1b4b" />
          <stop offset="100%" stop-color="#090d16" />
        </linearGradient>
        <radialGradient id="portalGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.8"/>
          <stop offset="40%" stop-color="#6366f1" stop-opacity="0.5"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="800" height="950" fill="url(#dungeonGrad)" />
      
      <!-- Dungeon Gate / Mystic Portal -->
      <ellipse cx="400" cy="420" rx="260" ry="200" fill="url(#portalGlow)" />
      <ellipse cx="400" cy="420" rx="230" ry="170" fill="none" stroke="#60a5fa" stroke-width="4" stroke-dasharray="14,10" />
      <ellipse cx="400" cy="420" rx="180" ry="130" fill="#0f172a" opacity="0.9" />
      <ellipse cx="400" cy="420" rx="140" ry="90" fill="#1e1b4b" />
      
      <!-- Particles -->
      <circle cx="280" cy="350" r="4" fill="#38bdf8"/>
      <circle cx="520" cy="480" r="6" fill="#a855f7"/>
      <circle cx="340" cy="520" r="3" fill="#67e8f9"/>
      <circle cx="480" cy="310" r="5" fill="#c084fc"/>
      
      <!-- Silhouette of Protagonist -->
      <path d="M385,620 C385,580 395,540 400,520 C405,540 415,580 415,620 L425,720 L375,720 Z" fill="#000000" />
      <ellipse cx="400" cy="505" rx="14" ry="16" fill="#000000"/>
      <!-- Glowing eye streak -->
      <path d="M404,502 Q430,490 460,495" stroke="#06b6d4" stroke-width="3" fill="none" />
      <circle cx="405" cy="502" r="3" fill="#67e8f9"/>
      
      <!-- Narration Box -->
      <rect x="80" y="70" width="640" height="70" rx="8" fill="#0b0f19" fill-opacity="0.9" stroke="#334155" stroke-width="1.5"/>
      <text x="110" y="112" font-family="system-ui, sans-serif" font-size="19" font-weight="500" fill="#cbd5e1">"In this world, those who cannot adapt are consumed by the abyss."</text>
    </svg>
  `;

  panels.push({
    id: `panel-${chapterNumber}-2`,
    panelNumber: 2,
    imageUrl: createSVGDataUrl(atmosphereSvg),
    caption: `The gate has opened in district 7.`,
    dialogs: [
      {
        text: 'The mana fluctuations... they are off the charts!',
        side: 'left',
        type: 'thought'
      }
    ],
    theme: 'dungeon-purple'
  });

  // 3. System Window / Status Panel or Critical Event
  const systemSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 900" width="800" height="900">
      <defs>
        <linearGradient id="sysGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#030712" />
          <stop offset="100%" stop-color="#0f172a" />
        </linearGradient>
        <filter id="neonGlow">
          <feDropShadow dx="0" dy="0" stdDeviation="6" flood-color="#0ea5e9" flood-opacity="0.8"/>
        </filter>
      </defs>
      <rect width="800" height="900" fill="url(#sysGrad)" />
      
      <!-- Holographic System Notification Window -->
      <rect x="70" y="180" width="660" height="520" rx="16" fill="#031633" fill-opacity="0.88" stroke="#0ea5e9" stroke-width="2.5" filter="url(#neonGlow)" />
      <line x1="70" y1="240" x2="730" y2="240" stroke="#0ea5e9" stroke-width="1.5" stroke-opacity="0.6"/>
      
      <!-- System Header -->
      <rect x="90" y="200" width="12" height="12" fill="#0ea5e9" />
      <text x="115" y="212" font-family="'Courier New', monospace" font-size="18" font-weight="bold" fill="#38bdf8" letter-spacing="2">SYSTEM NOTIFICATION</text>
      <text x="680" y="212" font-family="'Courier New', monospace" font-size="16" font-weight="bold" fill="#0284c7">#LV-${chapterNumber * 10 + 4}</text>
      
      <!-- Message Body -->
      <text x="110" y="295" font-family="system-ui, sans-serif" font-size="24" font-weight="bold" fill="#ffffff">[EMERGENCY QUEST TRIGGERED]</text>
      <text x="110" y="340" font-family="system-ui, sans-serif" font-size="18" font-weight="400" fill="#94a3b8">Target: Defeat the Calamity-Rank Monarch before the gate collapses.</text>
      
      <!-- Quest Stats Box -->
      <rect x="110" y="380" width="580" height="180" rx="10" fill="#020c1b" stroke="#1e3a8a" stroke-width="1.5"/>
      <text x="140" y="425" font-family="'Courier New', monospace" font-size="17" font-weight="600" fill="#38bdf8">▶ Current Strength: <tspan fill="#f59e0b">${chapterNumber * 150 + 450} (+45)</tspan></text>
      <text x="140" y="465" font-family="'Courier New', monospace" font-size="17" font-weight="600" fill="#38bdf8">▶ Hidden Rune: <tspan fill="#a855f7">Monarch's Authority [Active]</tspan></text>
      <text x="140" y="505" font-family="'Courier New', monospace" font-size="17" font-weight="600" fill="#38bdf8">▶ Failure Penalty: <tspan fill="#ef4444">Permanent Soul Erasure</tspan></text>
      <text x="140" y="540" font-family="'Courier New', monospace" font-size="17" font-weight="600" fill="#38bdf8">▶ Quest Reward: <tspan fill="#10b981">Shadow Extraction Mastery (S-Rank)</tspan></text>
      
      <!-- Accept Button -->
      <rect x="250" y="600" width="300" height="50" rx="25" fill="#0284c7" stroke="#38bdf8" stroke-width="2"/>
      <text x="400" y="632" text-anchor="middle" font-family="system-ui, sans-serif" font-size="18" font-weight="bold" fill="#ffffff">QUEST ACCEPTED</text>
    </svg>
  `;

  panels.push({
    id: `panel-${chapterNumber}-3`,
    panelNumber: 3,
    imageUrl: createSVGDataUrl(systemSvg),
    caption: `System Quest Activated: Episode ${chapterNumber}`,
    dialogs: [
      {
        speaker: 'System',
        text: 'A secret awakening quest has been assigned to the player.',
        side: 'center',
        type: 'system'
      }
    ],
    theme: 'system-blue'
  });

  // 4. Climax Combat / Dramatic Action Clash Panel
  const combatSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1100" width="800" height="1100">
      <defs>
        <linearGradient id="fireGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#450a0a"/>
          <stop offset="50%" stop-color="#18181b"/>
          <stop offset="100%" stop-color="#020617"/>
        </linearGradient>
        <radialGradient id="slashCenter" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#60a5fa" stop-opacity="0.9"/>
          <stop offset="30%" stop-color="#9333ea" stop-opacity="0.7"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="800" height="1100" fill="url(#fireGrad)" />
      
      <!-- Speed/Action lines -->
      <line x1="0" y1="100" x2="800" y2="900" stroke="#f43f5e" stroke-width="8" opacity="0.6"/>
      <line x1="100" y1="0" x2="700" y2="1100" stroke="#38bdf8" stroke-width="6" opacity="0.7"/>
      <line x1="0" y1="700" x2="800" y2="400" stroke="#e11d48" stroke-width="5" opacity="0.5"/>
      <line x1="50" y1="900" x2="750" y2="200" stroke="#a855f7" stroke-width="7" opacity="0.8"/>
      
      <!-- Central Slash Impact -->
      <circle cx="400" cy="550" r="280" fill="url(#slashCenter)" />
      <path d="M100,850 Q400,500 700,250" stroke="#ffffff" stroke-width="16" fill="none" stroke-linecap="round"/>
      <path d="M110,840 Q400,510 690,260" stroke="#38bdf8" stroke-width="26" stroke-opacity="0.6" fill="none" stroke-linecap="round"/>
      <path d="M250,750 Q400,550 550,350" stroke="#ec4899" stroke-width="12" fill="none"/>
      
      <!-- Dynamic Webtoon SFX Typography -->
      <text x="420" y="420" font-family="'Impact', sans-serif" font-size="96" font-weight="900" fill="#f43f5e" stroke="#ffffff" stroke-width="4" transform="rotate(-15 420 420)">KRAAAASH!!</text>
      <text x="260" y="700" font-family="'Impact', sans-serif" font-size="70" font-weight="900" fill="#38bdf8" stroke="#000000" stroke-width="3" transform="rotate(12 260 700)">SHZZZZT!</text>
      
      <!-- Speech bubble shout -->
      <polygon points="560,780 620,780 600,830" fill="#ffffff"/>
      <rect x="360" y="720" width="380" height="70" rx="35" fill="#ffffff" stroke="#e11d48" stroke-width="4"/>
      <text x="550" y="764" text-anchor="middle" font-family="system-ui, sans-serif" font-size="22" font-weight="900" fill="#991b1b">"YOU DARE STAND IN MY WAY?!"</text>
    </svg>
  `;

  panels.push({
    id: `panel-${chapterNumber}-4`,
    panelNumber: 4,
    imageUrl: createSVGDataUrl(combatSvg),
    caption: `The clash of titans shatters the dungeon floor!`,
    sfx: 'KRAAAASH!!',
    dialogs: [
      {
        speaker: 'Enemy Boss',
        text: 'YOU DARE STAND IN MY WAY?!',
        side: 'right',
        type: 'shout'
      }
    ],
    theme: 'dark-action'
  });

  // 5. Hero Resolve / Counter-Attack Panel
  const heroResolveSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 980" width="800" height="980">
      <defs>
        <linearGradient id="monarchAura" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#020617"/>
          <stop offset="50%" stop-color="#1e1b4b"/>
          <stop offset="100%" stop-color="#090514"/>
        </linearGradient>
        <radialGradient id="eyeFlame" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#67e8f9" stop-opacity="1"/>
          <stop offset="40%" stop-color="#0284c7" stop-opacity="0.8"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="800" height="980" fill="url(#monarchAura)"/>
      
      <!-- Shadow Soldiers / Silhouette silhouettes in background -->
      <path d="M120,600 L160,500 L200,600 Z" fill="#0f172a" stroke="#818cf8" stroke-width="2"/>
      <path d="M600,620 L640,490 L680,620 Z" fill="#0f172a" stroke="#818cf8" stroke-width="2"/>
      
      <!-- Close up face silhouette & Glowing Monarch Eyes -->
      <path d="M260,350 Q400,280 540,350 Q480,680 400,750 Q320,680 260,350 Z" fill="#0b0f19" stroke="#312e81" stroke-width="3"/>
      
      <!-- Eye streaks -->
      <circle cx="340" cy="460" r="12" fill="url(#eyeFlame)"/>
      <path d="M340,460 Q280,410 220,430" stroke="#38bdf8" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="460" cy="460" r="12" fill="url(#eyeFlame)"/>
      <path d="M460,460 Q520,410 580,430" stroke="#38bdf8" stroke-width="5" fill="none" stroke-linecap="round"/>
      
      <!-- Dark Flame Wings / Aura -->
      <path d="M400,750 Q150,550 50,300 Q200,450 350,600" fill="#4338ca" opacity="0.35"/>
      <path d="M400,750 Q650,550 750,300 Q600,450 450,600" fill="#4338ca" opacity="0.35"/>
      
      <!-- Protagonist Epic Dialog Bubble -->
      <rect x="180" y="800" width="440" height="80" rx="40" fill="#030712" stroke="#6366f1" stroke-width="3"/>
      <text x="400" y="848" text-anchor="middle" font-family="system-ui, sans-serif" font-size="28" font-weight="900" fill="#38bdf8" letter-spacing="4">"ARISE."</text>
    </svg>
  `;

  panels.push({
    id: `panel-${chapterNumber}-5`,
    panelNumber: 5,
    imageUrl: createSVGDataUrl(heroResolveSvg),
    caption: `The word echoed across the entire battlefield.`,
    dialogs: [
      {
        speaker: 'Protagonist',
        text: 'ARISE.',
        side: 'center',
        type: 'shout'
      }
    ],
    theme: 'golden-awakening'
  });

  // 6. Aftermath / Epic Shadow Army Scene
  const aftermathSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
      <defs>
        <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#020617"/>
          <stop offset="70%" stop-color="#1e1b4b"/>
          <stop offset="100%" stop-color="#030712"/>
        </linearGradient>
      </defs>
      <rect width="800" height="1000" fill="url(#nightSky)"/>
      
      <!-- Moon & Clouds -->
      <circle cx="400" cy="220" r="90" fill="#e0e7ff" opacity="0.9"/>
      <circle cx="430" cy="200" r="80" fill="#020617" opacity="0.8"/>
      
      <!-- Magic circle beneath army -->
      <ellipse cx="400" cy="720" rx="340" ry="120" fill="none" stroke="#818cf8" stroke-width="4" stroke-dasharray="12,8"/>
      <ellipse cx="400" cy="720" rx="270" ry="90" fill="none" stroke="#c084fc" stroke-width="2"/>
      
      <!-- Shadow army glowing eyes in rows -->
      <g fill="#38bdf8">
        <circle cx="220" cy="670" r="4"/><circle cx="235" cy="670" r="4"/>
        <circle cx="310" cy="650" r="5"/><circle cx="328" cy="650" r="5"/>
        <circle cx="400" cy="630" r="6"/><circle cx="420" cy="630" r="6"/>
        <circle cx="490" cy="650" r="5"/><circle cx="508" cy="650" r="5"/>
        <circle cx="580" cy="670" r="4"/><circle cx="595" cy="670" r="4"/>
        <circle cx="160" cy="720" r="3"/><circle cx="172" cy="720" r="3"/>
        <circle cx="640" cy="720" r="3"/><circle cx="652" cy="720" r="3"/>
      </g>
      
      <!-- Speech Bubbles / Dialogue -->
      <rect x="80" y="380" width="340" height="80" rx="16" fill="#0b0f19" fill-opacity="0.95" stroke="#38bdf8" stroke-width="2"/>
      <text x="105" y="415" font-family="system-ui, sans-serif" font-size="16" font-weight="bold" fill="#38bdf8">Hunter Association Scout:</text>
      <text x="105" y="442" font-family="system-ui, sans-serif" font-size="15" fill="#f1f5f9">"H-how is this possible... an army of S-ranks?!"</text>

      <rect x="380" y="490" width="340" height="80" rx="16" fill="#0b0f19" fill-opacity="0.95" stroke="#a855f7" stroke-width="2"/>
      <text x="405" y="525" font-family="system-ui, sans-serif" font-size="16" font-weight="bold" fill="#c084fc">Guild Master:</text>
      <text x="405" y="552" font-family="system-ui, sans-serif" font-size="15" fill="#f1f5f9">"He is no longer just a hunter... He is a God."</text>
    </svg>
  `;

  panels.push({
    id: `panel-${chapterNumber}-6`,
    panelNumber: 6,
    imageUrl: createSVGDataUrl(aftermathSvg),
    caption: `The Hunter Association watches in utter disbelief.`,
    dialogs: [
      {
        speaker: 'Scout',
        text: 'H-how is this possible... an army of S-ranks?!',
        side: 'left',
        type: 'speech'
      },
      {
        speaker: 'Guild Master',
        text: 'He is no longer just a hunter... He is a God.',
        side: 'right',
        type: 'speech'
      }
    ],
    theme: 'dungeon-purple'
  });

  // 7. Cliffhanger / To Be Continued Panel
  const endSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 850" width="800" height="850">
      <defs>
        <linearGradient id="endGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#020617"/>
          <stop offset="100%" stop-color="#000000"/>
        </linearGradient>
      </defs>
      <rect width="800" height="850" fill="url(#endGrad)"/>
      
      <!-- Subtle geometric lines -->
      <line x1="150" y1="350" x2="650" y2="350" stroke="#334155" stroke-width="2"/>
      <line x1="250" y1="360" x2="550" y2="360" stroke="#6366f1" stroke-width="1.5"/>
      
      <!-- To Be Continued Text -->
      <text x="400" y="300" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="44" font-weight="900" fill="#ffffff" letter-spacing="6">TO BE CONTINUED</text>
      <text x="400" y="420" text-anchor="middle" font-family="system-ui, sans-serif" font-size="20" font-weight="600" fill="#818cf8" letter-spacing="3">EPISODE ${chapterNumber + 1} RELEASES NEXT WEEK</text>
      
      <!-- Rating Prompt Box -->
      <rect x="200" y="490" width="400" height="130" rx="16" fill="#0f172a" stroke="#1e293b" stroke-width="2"/>
      <text x="400" y="535" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="600" fill="#94a3b8">Enjoyed this chapter? Drop a rating & comment!</text>
      <text x="400" y="585" text-anchor="middle" font-family="system-ui, sans-serif" font-size="28" fill="#f59e0b">★★★★★</text>
      
      <!-- Credits -->
      <text x="400" y="720" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" fill="#64748b">Translated & Preserved for Free Reading on ManhwaVerse</text>
    </svg>
  `;

  panels.push({
    id: `panel-${chapterNumber}-7`,
    panelNumber: 7,
    imageUrl: createSVGDataUrl(endSvg),
    caption: `End of Episode ${chapterNumber}. Next chapter coming soon!`,
    theme: 'dark-action'
  });

  return panels;
}

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}
