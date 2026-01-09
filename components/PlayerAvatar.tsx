
import React, { useState } from 'react';

interface PlayerAvatarProps {
  level: number;
}

const PlayerAvatar: React.FC<PlayerAvatarProps> = ({ level }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  
  // Level milestones for gear progression
  const milestones = [
    { lvl: 10, item: 'Wooden Shield', active: level >= 10 },
    { lvl: 25, item: 'Steel Sword', active: level >= 25 },
    { lvl: 50, item: 'Hero\'s Cape', active: level >= 50 },
    { lvl: 100, item: 'Knight\'s Plate', active: level >= 100 },
  ];

  const colors = {
    skin: '#fdba74',
    hair: '#854d0e',
    hairLight: '#a16207',
    armorBlue: '#1e40af',
    armorGold: '#fbbf24',
    capeRed: '#b91c1c',
    swordSilver: '#e2e8f0',
    swordHilt: '#fbbf24',
    shieldBlue: '#1e3a8a',
    shieldGold: '#eab308',
    boots: '#451a03',
    tunic: '#166534',
  };

  return (
    <div 
      className="relative w-24 h-24 pixel-border bg-[#1a1a2e] flex items-center justify-center overflow-visible group shrink-0 cursor-help"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {/* Tooltip for Learning Progression */}
      {showTooltip && (
        <div className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-48 bg-black border-2 border-blue-500 p-2 z-[110] shadow-[4px_4px_0_0_#000] animate-in fade-in slide-in-from-top-2">
          <div className="font-pixel text-[7px] text-blue-400 mb-2 border-b border-blue-900 pb-1">QUEST INSIGHTS</div>
          <div className="space-y-1">
            {milestones.map(m => (
              <div key={m.lvl} className={`font-pixel text-[6px] flex justify-between ${m.active ? 'text-green-400' : 'text-slate-600'}`}>
                <span>{m.item}</span>
                <span>LV.{m.lvl}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <svg 
        viewBox="0 0 32 32" 
        className="w-20 h-20 transition-all duration-300 group-hover:scale-110 drop-shadow-[0_0_8px_rgba(59,130,246,0.3)]"
        style={{ shapeRendering: 'crispEdges' }}
      >
        {/* CAPE */}
        {level >= 50 && (
          <g className="animate-pulse">
            <rect x="8" y="14" width="16" height="12" fill={colors.capeRed} />
            <rect x="7" y="15" width="18" height="10" fill={colors.capeRed} />
            <rect x="9" y="12" width="14" height="2" fill={colors.capeRed} />
          </g>
        )}

        {/* BODY */}
        <g>
          <rect x="11" y="14" width="10" height="10" fill={level >= 100 ? colors.armorBlue : colors.tunic} />
          <rect x="12" y="24" width="3" height="4" fill={level >= 100 ? colors.armorBlue : '#78350f'} />
          <rect x="17" y="24" width="3" height="4" fill={level >= 100 ? colors.armorBlue : '#78350f'} />
          <rect x="11" y="27" width="4" height="2" fill={colors.boots} />
          <rect x="17" y="27" width="4" height="2" fill={colors.boots} />
          {level >= 100 && (
            <>
              <rect x="11" y="14" width="10" height="2" fill={colors.armorGold} />
              <rect x="11" y="21" width="10" height="1" fill={colors.armorGold} />
              <rect x="15" y="16" width="2" height="5" fill={colors.armorGold} />
            </>
          )}
        </g>

        {/* HEAD */}
        <g>
          <rect x="12" y="7" width="8" height="8" fill={colors.skin} />
          <rect x="11" y="5" width="10" height="4" fill={colors.hair} />
          <rect x="10" y="6" width="1" height="5" fill={colors.hair} />
          <rect x="21" y="6" width="1" height="1" fill={colors.hair} />
          <rect x="13" y="4" width="2" height="1" fill={colors.hairLight} />
          <rect x="17" y="4" width="2" height="1" fill={colors.hairLight} />
          <rect x="13" y="10" width="2" height="2" fill="#000" />
          <rect x="17" y="10" width="2" height="2" fill="#000" />
        </g>

        {/* SHIELD */}
        {level >= 10 && (
          <g transform="translate(-4, 2)">
            <rect x="6" y="13" width="7" height="9" fill={colors.shieldGold} />
            <rect x="7" y="14" width="5" height="7" fill={colors.shieldBlue} />
            <rect x="9" y="16" width="1" height="3" fill={colors.shieldGold} />
          </g>
        )}

        {/* SWORD */}
        {level >= 25 && (
          <g transform="translate(4, 0)">
            <rect x="19" y="5" width="2" height="10" fill={colors.swordSilver} />
            <rect x="18" y="15" width="4" height="2" fill={colors.swordHilt} />
            <rect x="19" y="17" width="2" height="2" fill={colors.boots} />
          </g>
        )}
      </svg>
      <div className="absolute -top-2 -right-2 bg-blue-600 border-2 border-white px-1 font-pixel text-[8px] text-white shadow-lg">
        LV.{level}
      </div>
    </div>
  );
};

export default PlayerAvatar;
