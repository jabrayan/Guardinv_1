import React from 'react';
import { HostStatus, Severity } from '../types';

interface StatusBadgeProps {
  status?: HostStatus | string;
  severity?: Severity;
  className?: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, severity, className = '' }) => {
  let colorClass = 'bg-gray-700 text-gray-300';
  let label = '';

  if (status) {
    switch (status) {
      case HostStatus.UP:
        colorClass = 'bg-green-900/50 text-green-400 border border-green-700/50';
        label = 'ATIVO';
        break;
      case HostStatus.DOWN:
        colorClass = 'bg-red-900/50 text-red-400 border border-red-700/50';
        label = 'INATIVO';
        break;
      case HostStatus.WARNING:
        colorClass = 'bg-yellow-900/50 text-yellow-400 border border-yellow-700/50';
        label = 'ALERTA';
        break;
      case HostStatus.UNREACHABLE:
        colorClass = 'bg-yellow-900/50 text-yellow-400 border border-yellow-700/50';
        label = 'INACESSÍVEL';
        break;
      case HostStatus.MAINTENANCE:
        colorClass = 'bg-blue-900/50 text-blue-400 border border-blue-700/50';
        label = 'MANUTENÇÃO';
        break;
      default:
        label = status;
    }
  } else if (severity) {
    switch (severity) {
      case Severity.DISASTER:
        colorClass = 'bg-red-900 text-white font-bold animate-pulse';
        label = 'DESASTRE';
        break;
      case Severity.HIGH:
        colorClass = 'bg-red-800 text-red-100';
        label = 'ALTO';
        break;
      case Severity.AVERAGE:
        colorClass = 'bg-orange-800 text-orange-100';
        label = 'MÉDIO';
        break;
      case Severity.WARNING:
        colorClass = 'bg-yellow-800 text-yellow-100';
        label = 'AVISO';
        break;
      case Severity.INFORMATION:
        colorClass = 'bg-blue-800 text-blue-100';
        label = 'INFO';
        break;
      default:
        label = severity;
    }
  }

  return (
    <span className={`px-2 py-1 rounded text-xs font-medium uppercase tracking-wider ${colorClass} ${className}`}>
      {label}
    </span>
  );
};

export default StatusBadge;