'use client';

import React, { useState } from 'react';
import { Network, ExternalLink } from 'lucide-react';
import { Connector } from './MemorySidebar';
import { Memory } from './MemoryCard';

interface Node {
  id: string;
  label: string;
  x: number;
  y: number;
  color: string;
  glow: string;
  status?: 'connected' | 'connecting' | 'disconnected';
  isMemory?: boolean;
}

interface Connection {
  from: string;
  to: string;
  status?: 'connected' | 'connecting' | 'disconnected';
  isMemory?: boolean;
}

interface KnowledgeGraphProps {
  memories: Memory[];
  connectors: Connector[];
}

const connectorColors = {
  gmail: '#ea4335',
  calendar: '#4285f4',
  zoom: '#2d8cff',
  notion: '#475569',
  drive: '#34a853',
  slack: '#4a154b',
};

const connectorGlows = {
  gmail: 'rgba(234, 67, 53, 0.12)',
  calendar: 'rgba(66, 133, 244, 0.12)',
  zoom: 'rgba(45, 140, 255, 0.12)',
  notion: 'rgba(71, 85, 105, 0.12)',
  drive: 'rgba(52, 168, 83, 0.12)',
  slack: 'rgba(74, 21, 75, 0.12)',
};

export default function KnowledgeGraph({ memories, connectors }: KnowledgeGraphProps) {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  // Center node representing the Cortex brain center
  const coreNode: Node = {
    id: 'cortex',
    label: 'Brain Cortex',
    x: 150,
    y: 110,
    color: '#B88E10',
    glow: 'rgba(184, 142, 16, 0.15)',
  };

  const dynamicNodes: Node[] = [coreNode];
  const dynamicConnections: Connection[] = [];

  // Hexagon positioning logic for connectors (Gmail, Calendar, Zoom, Notion, Drive, Slack)
  const radius = 60;
  const cx = 150;
  const cy = 110;

  // Let's loop through connectors and place them in a circle
  connectors.forEach((conn, index) => {
    // 6 connectors: 0, 60, 120, 180, 240, 300 degrees
    const angleRad = (index * 60 * Math.PI) / 180;
    const x = cx + radius * Math.cos(angleRad);
    const y = cy + radius * Math.sin(angleRad);

    const isConnected = conn.status === 'connected';
    const isConnecting = conn.status === 'connecting';

    let color = '#94A3B8'; // Slate grey for disconnected
    let glow = 'rgba(148, 163, 184, 0.05)';

    if (isConnected) {
      color = connectorColors[conn.icon] || '#B88E10';
      glow = connectorGlows[conn.icon] || 'rgba(184, 142, 16, 0.15)';
    } else if (isConnecting) {
      color = '#B88E10'; // Gold/Amber
      glow = 'rgba(184, 142, 16, 0.15)';
    }

    dynamicNodes.push({
      id: conn.id,
      label: conn.name,
      x,
      y,
      color,
      glow,
      status: conn.status,
    });

    dynamicConnections.push({
      from: 'cortex',
      to: conn.id,
      status: conn.status,
    });
  });

  // Recent memories: add them as small nodes connected to cortex
  const recentMemories = memories.slice(0, 3);
  recentMemories.forEach((mem, index) => {
    // Put them in between connector nodes at a outer radius
    const angles = [30, 150, 270]; // Degrees
    const angleRad = (angles[index] * Math.PI) / 180;
    const x = cx + 85 * Math.cos(angleRad);
    const y = cy + 85 * Math.sin(angleRad);

    dynamicNodes.push({
      id: mem.id,
      label: mem.title,
      x,
      y,
      color: '#16a34a', // Green memory nodes
      glow: 'rgba(22, 163, 74, 0.15)',
      isMemory: true,
    });

    dynamicConnections.push({
      from: 'cortex',
      to: mem.id,
      isMemory: true,
    });
  });

  const isLineHighlighted = (conn: Connection) => {
    if (!hoveredNode) return false;
    return conn.from === hoveredNode || conn.to === hoveredNode;
  };

  const handleOpenBrainMap = () => {
    const totalAssoc = (connectors.filter(c => c.status === 'connected').length * 200) + (memories.length * 3);
    alert(`🌌 Opening complete Brain Map... Indexing ${totalAssoc} memory associations.`);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      {/* Title */}
      <span
        style={{
          fontSize: '11px',
          fontWeight: 700,
          color: '#64748B',
          letterSpacing: '1px',
        }}
      >
        🌌 KNOWLEDGE GRAPH
      </span>

      {/* SVG Canvas Container */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '220px',
          backgroundColor: '#FAF9F6', // Light beige grid backing
          borderRadius: '12px',
          border: '2px solid #000000',
          boxShadow: '3px 3px 0px #000000',
          overflow: 'hidden',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {/* Soft shadow filter */}
        <svg style={{ position: 'absolute', width: 0, height: 0 }}>
          <defs>
            <filter id="soft-shadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#000000" floodOpacity="0.05" />
            </filter>
          </defs>
        </svg>

        {/* Neural Network SVG */}
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 300 220"
          style={{ pointerEvents: 'auto' }}
        >
          {/* Connection Lines */}
          {dynamicConnections.map((conn, i) => {
            const fromNode = dynamicNodes.find(n => n.id === conn.from);
            const toNode = dynamicNodes.find(n => n.id === conn.to);
            if (!fromNode || !toNode) return null;

            const highlighted = isLineHighlighted(conn);

            // Connection line styling
            let strokeColor = '#E2E8F0';
            let strokeWidth = 1.5;
            let isDashed = false;

            if (conn.isMemory) {
              strokeColor = '#BBF7D0'; // Light green for memory links
              strokeWidth = 1.5;
            } else if (conn.status === 'connected') {
              strokeColor = '#CBD5E1';
              strokeWidth = 2;
            } else if (conn.status === 'connecting') {
              strokeColor = '#FEF08A'; // yellow connecting line
              strokeWidth = 2;
              isDashed = true;
            } else {
              // disconnected
              strokeColor = '#F1F5F9';
              isDashed = true;
            }

            if (highlighted) {
              strokeColor = toNode.color;
              strokeWidth = 2.5;
              isDashed = false;
            }

            return (
              <line
                key={i}
                x1={fromNode.x}
                y1={fromNode.y}
                x2={toNode.x}
                y2={toNode.y}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                strokeDasharray={isDashed ? '4 3' : 'none'}
                style={{
                  transition: 'stroke 0.2s ease, stroke-width 0.2s ease',
                }}
              />
            );
          })}

          {/* Core nodes */}
          {dynamicNodes.map((node) => {
            const isHovered = hoveredNode === node.id;
            const isAnyHovered = hoveredNode !== null;
            const opacity = !isAnyHovered || isHovered ? 1 : 0.55;

            // Size configurations
            let r = 8;
            if (node.id === 'cortex') {
              r = isHovered ? 13 : 10;
            } else if (node.isMemory) {
              r = isHovered ? 7 : 5;
            } else {
              r = isHovered ? 9 : 7;
            }

            // Outer halo fill
            const outerHaloRadius = node.id === 'cortex' ? r + 10 : r + 8;
            const isDisconnected = node.status === 'disconnected';

            return (
              <g
                key={node.id}
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
                style={{ cursor: 'pointer' }}
              >
                {/* Outer halo */}
                {(isHovered || node.status === 'connecting') && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={outerHaloRadius}
                    fill={node.glow}
                    style={{ transition: 'all 0.2s ease' }}
                  />
                )}

                {/* Main White Dot with Rims */}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={r}
                  fill={node.id === 'cortex' ? node.color : '#FFFFFF'}
                  stroke={node.color}
                  strokeWidth={isHovered ? 3.5 : 2.5}
                  filter="url(#soft-shadow)"
                  style={{
                    transition: 'all 0.2s cubic-bezier(0.25, 0.8, 0.25, 1)',
                    opacity: isDisconnected && !isHovered ? 0.45 : opacity,
                  }}
                />

                {/* Node Label Text */}
                <text
                  x={node.x}
                  y={node.y + (node.id === 'cortex' ? -18 : 18)}
                  textAnchor="middle"
                  fill={isHovered ? '#1E293B' : (isDisconnected ? '#94A3B8' : '#64748B')}
                  fontSize={node.id === 'cortex' ? '12px' : '9px'}
                  fontWeight={node.id === 'cortex' || isHovered ? 700 : 500}
                  style={{
                    transition: 'all 0.2s ease',
                    userSelect: 'none',
                    opacity: isDisconnected && !isHovered ? 0.5 : opacity,
                  }}
                >
                  {node.label.length > 15 ? node.label.substring(0, 12) + '...' : node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Action link button */}
      <button
        onClick={handleOpenBrainMap}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          padding: '10px',
          borderRadius: '10px',
          backgroundColor: '#FFFFFF',
          border: '2px solid #000000',
          color: '#000000',
          fontSize: '12px',
          fontWeight: 700,
          cursor: 'pointer',
          transition: 'all 0.15s cubic-bezier(0.25, 0.8, 0.25, 1)',
          boxShadow: '3px 3px 0px #000000',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#FEF9E6';
          e.currentTarget.style.transform = 'translate(1px, 1px)';
          e.currentTarget.style.boxShadow = '2px 2px 0px #000000';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#FFFFFF';
          e.currentTarget.style.transform = 'none';
          e.currentTarget.style.boxShadow = '3px 3px 0px #000000';
        }}
      >
        <Network size={13} />
        Open Brain Map
        <ExternalLink size={11} style={{ opacity: 0.7 }} />
      </button>
    </div>
  );
}
