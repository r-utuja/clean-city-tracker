import { useState, useEffect } from 'react';
import { LOCATIONS, GRAPH_CONNECTIONS } from '../../constants/locations.js';

export default function RouteView({ routes = [], selectedRouteId, onSelectRoute, activeDispatches = [] }) {
  const activeRoute = routes?.find(r => r.id === selectedRouteId) || routes?.[0] || null;
  const pathKeys = activeRoute?.pathKeys || [];

  // Helper to determine if an edge is on a specific route
  function isEdgeOnRoute(fromKey, toKey, routePathKeys) {
    if (!routePathKeys || routePathKeys.length < 2) return false;
    for (let i = 0; i < routePathKeys.length - 1; i++) {
      const u = routePathKeys[i];
      const v = routePathKeys[i + 1];
      if ((u === fromKey && v === toKey) || (u === toKey && v === fromKey)) {
        return true;
      }
    }
    return false;
  }

  // Helper to check if a node is on a specific route
  function isNodeOnRoute(key, routePathKeys) {
    return routePathKeys?.includes(key);
  }

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      {/* Route Cards Panel */}
      {routes && routes.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
          {routes.map((r) => {
          const isSelected = r.id === selectedRouteId;
          const isShortest = r.id === 1; // sorted by distance, so ID 1 is always the shortest
          
          let cardBorderColor = isSelected ? '#0f766e' : '#e2e8f0';
          let badgeBg = '#f1f5f9';
          let badgeColor = '#475569';
          let cardBg = isSelected ? '#f0fdfa' : '#ffffff';

          if (isShortest) {
            badgeBg = '#d1fae5';
            badgeColor = '#065f46';
          }

          return (
            <div 
              key={r.id}
              onClick={() => onSelectRoute(r.id)}
              style={{
                background: cardBg,
                border: `2px solid ${cardBorderColor}`,
                padding: '12px 16px',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                boxShadow: isSelected ? '0 4px 12px rgba(15, 118, 110, 0.1)' : 'none'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', color: '#64748b' }}>
                  {r.name}
                </span>
                <span style={{ fontSize: '9px', fontWeight: '700', padding: '2px 6px', borderRadius: '10px', background: badgeBg, color: badgeColor }}>
                  {isShortest ? 'SHORTEST' : 'ALT'}
                </span>
              </div>
              <strong style={{ fontSize: '18px', color: isSelected ? '#0f766e' : '#334155' }}>
                {r.totalDistanceKm} km
              </strong>
              <div style={{ fontSize: '11px', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {r.path.join(' → ')}
              </div>
            </div>
          );
        })}
      </div>
      ) : (
        <div style={{ padding: '16px', background: '#f8fafc', border: '1px dashed #cbd5e1', borderRadius: '12px', textAlign: 'center', color: '#64748b', fontSize: '13px', fontWeight: '600' }}>
          Select an active dispatch above or use the Manual Path Planner to calculate routes.
        </div>
      )}

      {/* SVG Pune Map with Multiple Paths Layered */}
      <div style={{ background: '#1e293b', padding: '24px', borderRadius: '16px', border: '1px solid #334155', position: 'relative' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h4 style={{ margin: 0, fontSize: '14px', fontWeight: '800', textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.5px' }}>
            Pune Municipal Network Map
          </h4>
          <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '600' }}>
            {routes.length > 0 ? `Showing ${routes.length} alternative routes` : 'Pune City Dispatch Map'}
          </span>
        </div>
        
        <svg 
          viewBox="0 0 600 380" 
          style={{ width: '100%', height: 'auto', background: '#0f172a', borderRadius: '12px' }}
        >
          <defs>
            <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#1e293b" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />

          {/* Render Graph Edges (Connections) */}
          {GRAPH_CONNECTIONS.map((conn) => {
            const fromLoc = LOCATIONS.find(l => l.graphNodeKey === conn.from);
            const toLoc = LOCATIONS.find(l => l.graphNodeKey === conn.to);
            if (!fromLoc || !toLoc) return null;

            // Check if this connection is part of any computed routes
            const isOnSelected = activeRoute ? isEdgeOnRoute(conn.from, conn.to, activeRoute.pathKeys) : false;
            
            // Find other non-selected routes that use this edge
            const otherRoutes = activeRoute ? routes.filter(r => r.id !== activeRoute.id) : [];
            const isOnAlternative = otherRoutes.some(r => isEdgeOnRoute(conn.from, conn.to, r.pathKeys));

            let lineColor = '#334155';
            let strokeWidth = '1';
            let strokeDash = '2 2';
            let showGlow = false;

            if (isOnSelected) {
              lineColor = '#06b6d4'; // Cyan active glow
              strokeWidth = '3.2';
              strokeDash = 'none';
              showGlow = true;
            } else if (isOnAlternative) {
              lineColor = '#f59e0b'; // Amber alternative route
              strokeWidth = '2';
              strokeDash = '2 2';
            } else {
              lineColor = '#1e293b'; // standard background connection
            }

            return (
              <g key={`${conn.from}-${conn.to}`}>
                {/* Glow Underlay for selected path */}
                {showGlow && (
                  <line 
                    x1={fromLoc.x} y1={fromLoc.y} 
                    x2={toLoc.x} y2={toLoc.y} 
                    stroke="#0ea5e9" 
                    strokeWidth="5" 
                    opacity="0.2" 
                    strokeLinecap="round"
                  />
                )}
                {/* Core Edge Connection */}
                <line 
                  x1={fromLoc.x} y1={fromLoc.y} 
                  x2={toLoc.x} y2={toLoc.y} 
                  stroke={lineColor} 
                  strokeWidth={strokeWidth} 
                  strokeDasharray={strokeDash}
                  strokeLinecap="round"
                  style={{ transition: 'all 0.3s ease' }}
                />
                {/* Distance Tag midway */}
                <rect 
                  x={(fromLoc.x + toLoc.x) / 2 - 14} 
                  y={(fromLoc.y + toLoc.y) / 2 - 7} 
                  width="28" 
                  height="14" 
                  rx="3" 
                  fill="#1e293b" 
                  stroke="#334155"
                  strokeWidth="1"
                />
                <text 
                  x={(fromLoc.x + toLoc.x) / 2} 
                  y={(fromLoc.y + toLoc.y) / 2 + 3} 
                  fill={isOnSelected ? '#38bdf8' : isOnAlternative ? '#fbbf24' : '#64748b'} 
                  fontSize="8px" 
                  fontWeight="800" 
                  textAnchor="middle"
                >
                  {conn.distance}k
                </text>
              </g>
            );
          })}

          {/* Render Graph Nodes */}
          {LOCATIONS.map((loc) => {
            const isOnSelected = activeRoute ? isNodeOnRoute(loc.graphNodeKey, activeRoute.pathKeys) : false;
            const otherRoutes = activeRoute ? routes.filter(r => r.id !== activeRoute.id) : [];
            const isOnAlternative = otherRoutes.some(r => isNodeOnRoute(loc.graphNodeKey, r.pathKeys));

            const isStart = activeRoute ? activeRoute.pathKeys[0] === loc.graphNodeKey : false;
            const isEnd = activeRoute ? activeRoute.pathKeys[activeRoute.pathKeys.length - 1] === loc.graphNodeKey : false;

            // Check if this location has an active dispatch team assigned
            const dispatchForLoc = activeDispatches?.find(d => 
              d.complaint.locationName.toLowerCase() === loc.name.toLowerCase()
            );
            const isAssignedArea = !!dispatchForLoc;

            let nodeFill = '#475569';
            let strokeColor = '#64748b';
            let size = 4.5;
            let showPulse = false;

            if (isOnSelected) {
              nodeFill = '#06b6d4';
              strokeColor = '#38bdf8';
              size = 6;
              showPulse = true;
            } else if (isOnAlternative) {
              nodeFill = '#d97706';
              strokeColor = '#fbbf24';
              size = 5.5;
            }

            if (isStart) {
              nodeFill = '#10b981';
              strokeColor = '#34d399';
              size = 7.5;
            }
            if (isEnd) {
              nodeFill = '#ef4444';
              strokeColor = '#f87171';
              size = 7.5;
            }

            if (isAssignedArea && !isStart && !isEnd && !isOnSelected && !isOnAlternative) {
              nodeFill = '#a855f7'; // Purple for active dispatch zones
              strokeColor = '#c084fc';
              size = 6;
            }

            return (
              <g key={loc.id} style={{ cursor: 'pointer' }}>
                {/* Glowing Pulse Ring for selected/start/end nodes */}
                {showPulse && (
                  <circle 
                    cx={loc.x} cy={loc.y} 
                    r={size + 3} 
                    fill="none" 
                    stroke={strokeColor} 
                    strokeWidth="1" 
                    opacity="0.6"
                  >
                    <animate 
                      attributeName="r" 
                      values={`${size}; ${size + 4}; ${size}`} 
                      dur="2.5s" 
                      repeatCount="indefinite" 
                    />
                    <animate 
                      attributeName="opacity" 
                      values="0.8; 0.1; 0.8" 
                      dur="2.5s" 
                      repeatCount="indefinite" 
                    />
                  </circle>
                )}

                {/* Glowing Pulse Ring for active dispatches */}
                {isAssignedArea && (
                  <circle 
                    cx={loc.x} cy={loc.y} 
                    r={size + 4} 
                    fill="none" 
                    stroke="#a855f7" 
                    strokeWidth="1" 
                    opacity="0.8"
                  >
                    <animate 
                      attributeName="r" 
                      values={`${size + 2}; ${size + 6}; ${size + 2}`} 
                      dur="2s" 
                      repeatCount="indefinite" 
                    />
                    <animate 
                      attributeName="opacity" 
                      values="0.8; 0.1; 0.8" 
                      dur="2s" 
                      repeatCount="indefinite" 
                    />
                  </circle>
                )}

                {/* Core node dot */}
                <circle 
                  cx={loc.x} cy={loc.y} 
                  r={size} 
                  fill={nodeFill} 
                  stroke="#0f172a" 
                  strokeWidth="2"
                  style={{ transition: 'all 0.3s ease' }}
                />

                {/* Label text */}
                <text 
                  x={loc.x} 
                  y={loc.y - size - 3} 
                  fill={isStart ? '#10b981' : isEnd ? '#ef4444' : isAssignedArea ? '#c084fc' : isOnSelected ? '#f8fafc' : '#94a3b8'} 
                  fontSize="9px" 
                  fontWeight={(isOnSelected || isAssignedArea) ? '800' : '600'} 
                  textAnchor="middle"
                  style={{ transition: 'fill 0.3s' }}
                >
                  {loc.name}
                </text>

                {/* Sub-label for team assigned area */}
                {isAssignedArea && (
                  <text
                    x={loc.x}
                    y={loc.y + size + 8}
                    fill="#c084fc"
                    fontSize="7.5px"
                    fontWeight="800"
                    textAnchor="middle"
                  >
                    {dispatchForLoc.assignment.teamName}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        
        {/* Legend */}
        <div style={{ display: 'flex', gap: '16px', marginTop: '16px', fontSize: '11px', fontWeight: '700', color: '#94a3b8', justifyContent: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#a855f7' }}></span>
            <span>Assigned Dispatch Area</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }}></span>
            <span>Start Location</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444' }}></span>
            <span>Destination</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#06b6d4' }}></span>
            <span>Selected Path</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '2px', borderTop: '2px dashed #f59e0b', display: 'inline-block' }}></span>
            <span>Alternative Paths</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#475569' }}></span>
            <span>Unused connections</span>
          </div>
        </div>
      </div>
    </div>
  );
}
