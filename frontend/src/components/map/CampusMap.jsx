import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '../../store/appStore';
import { MapPin, Navigation } from 'lucide-react';

const locations = {
  library: { x: 150, y: 120, label: 'Library', color: '#3b82f6' },
  canteen: { x: 350, y: 180, label: 'Canteen', color: '#10b981' },
  auditorium: { x: 250, y: 280, label: 'Auditorium', color: '#f59e0b' },
  office: { x: 450, y: 150, label: 'Admin Office', color: '#8b5cf6' },
  'computer lab': { x: 200, y: 220, label: 'Computer Lab', color: '#ec4899' },
};

const CampusMap = () => {
  const { highlightedLocation } = useAppStore();
  const [hoveredLocation, setHoveredLocation] = useState(null);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
          <Navigation className="w-5 h-5 text-primary-500" />
          Campus Map
        </h2>
      </div>

      <div className="relative bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800 rounded-xl overflow-hidden">
        <svg
          viewBox="0 0 600 400"
          className="w-full h-auto"
          style={{ minHeight: '400px' }}
        >
          {/* Grid Background */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(0,0,0,0.05)" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="600" height="400" fill="url(#grid)" />

          {/* Roads */}
          <path
            d="M 100 200 L 500 200 M 300 50 L 300 350"
            stroke="rgba(0,0,0,0.1)"
            strokeWidth="30"
            fill="none"
          />

          {/* Buildings */}
          {Object.entries(locations).map(([key, loc]) => {
            const isHighlighted = highlightedLocation === key;
            const isHovered = hoveredLocation === key;
            const isActive = isHighlighted || isHovered;

            return (
              <g key={key}>
                {/* Building marker */}
                <motion.circle
                  cx={loc.x}
                  cy={loc.y}
                  r={isActive ? 25 : 20}
                  fill={loc.color}
                  opacity={isActive ? 1 : 0.7}
                  onMouseEnter={() => setHoveredLocation(key)}
                  onMouseLeave={() => setHoveredLocation(null)}
                  style={{ cursor: 'pointer' }}
                  animate={{
                    scale: isHighlighted ? [1, 1.2, 1] : 1,
                  }}
                  transition={{
                    repeat: isHighlighted ? Infinity : 0,
                    duration: 1.5,
                  }}
                />

                {/* Pulse effect for highlighted location */}
                {isHighlighted && (
                  <motion.circle
                    cx={loc.x}
                    cy={loc.y}
                    r={20}
                    fill={loc.color}
                    initial={{ scale: 1, opacity: 0.5 }}
                    animate={{ scale: 2, opacity: 0 }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  />
                )}

                {/* Icon */}
                <MapPin
                  x={loc.x - 8}
                  y={loc.y - 8}
                  width={16}
                  height={16}
                  className="text-white"
                  style={{ pointerEvents: 'none' }}
                />

                {/* Label */}
                <text
                  x={loc.x}
                  y={loc.y + 40}
                  textAnchor="middle"
                  className="text-xs font-semibold"
                  fill={isActive ? loc.color : '#6b7280'}
                  style={{ pointerEvents: 'none' }}
                >
                  {loc.label}
                </text>

                {/* Tooltip on hover */}
                {isHovered && (
                  <g>
                    <rect
                      x={loc.x - 60}
                      y={loc.y - 60}
                      width={120}
                      height={30}
                      rx={8}
                      fill="rgba(0,0,0,0.8)"
                    />
                    <text
                      x={loc.x}
                      y={loc.y - 40}
                      textAnchor="middle"
                      className="text-xs font-medium"
                      fill="white"
                    >
                      Click for details
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-2">
        {Object.entries(locations).map(([key, loc]) => (
          <div
            key={key}
            className={`
              flex items-center gap-2 px-3 py-2 rounded-lg
              transition-all duration-200 cursor-pointer
              ${highlightedLocation === key
                ? 'bg-primary-50 dark:bg-primary-900/20 border-2 border-primary-500'
                : 'bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700'
              }
            `}
            onMouseEnter={() => setHoveredLocation(key)}
            onMouseLeave={() => setHoveredLocation(null)}
          >
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: loc.color }}
            />
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
              {loc.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CampusMap;
