import React from 'react';
import { TOPOLOGY_NODES, TOPOLOGY_LINKS } from '../constants';
import { HostStatus } from '../types';
import { Server, Cloud, Router, Box, Activity } from 'lucide-react';

const TopologyMap: React.FC = () => {
  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'cloud': return <Cloud size={24} />;
      case 'router': return <Router size={24} />;
      case 'server': return <Server size={24} />;
      default: return <Box size={24} />;
    }
  };

  const getStatusColor = (status: HostStatus) => {
    switch (status) {
      case HostStatus.UP: return '#4ade80'; // green-400
      case HostStatus.DOWN: return '#ef4444'; // red-500
      case HostStatus.WARNING: return '#facc15'; // yellow-400
      default: return '#9ca3af';
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-700 p-4 shadow-sm h-full overflow-hidden relative">
      <div className="absolute top-4 left-4 z-10 flex items-center space-x-2">
         <Activity className="text-blue-400" size={20} />
         <h3 className="text-gray-200 font-semibold">Topologia de Rede</h3>
      </div>
      
      <svg width="100%" height="400" className="w-full h-full">
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="28" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#4b5563" />
          </marker>
        </defs>
        
        {/* Links */}
        {TOPOLOGY_LINKS.map((link, i) => {
          const source = TOPOLOGY_NODES.find(n => n.id === link.source);
          const target = TOPOLOGY_NODES.find(n => n.id === link.target);
          if (!source || !target) return null;

          return (
            <g key={i}>
              <line
                x1={source.x}
                y1={source.y}
                x2={target.x}
                y2={target.y}
                stroke="#4b5563"
                strokeWidth="2"
                markerEnd="url(#arrowhead)"
              />
              {/* Simple label for bandwidth */}
              <text 
                x={(source.x + target.x) / 2} 
                y={(source.y + target.y) / 2 - 5} 
                fill="#9ca3af" 
                fontSize="10"
                textAnchor="middle"
              >
                {link.bandwidth}
              </text>
            </g>
          );
        })}

        {/* Nodes */}
        {TOPOLOGY_NODES.map((node) => (
          <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
            <circle
              r="24"
              fill="#1f2937"
              stroke={getStatusColor(node.status)}
              strokeWidth="3"
              className="cursor-pointer hover:fill-gray-700 transition-colors"
            />
            <foreignObject x="-12" y="-12" width="24" height="24" className="pointer-events-none text-gray-300">
              <div className="flex justify-center items-center h-full">
                {getNodeIcon(node.type)}
              </div>
            </foreignObject>
            <text
              y="40"
              textAnchor="middle"
              fill="#e5e7eb"
              fontSize="12"
              fontWeight="500"
              className="pointer-events-none select-none"
            >
              {node.name}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

export default TopologyMap;