

import { Host, HostStatus, Severity, Event, TopologyNode, TopologyLink, MetricPoint, Flow, DDoSEvent, ElasticIndexStats, User, UserRole, SnmpMetricOption, AppStats, CdnStats, AsnStats, GeoStats, DnsStats, CgnatStats, PortStats, AttackedPort, IcmpEvent, InternalThreat, BgpSession, OltPonStatus, GeoNode, GeoLink, SnmpTemplate, ExternalScript } from './types';

export const MOCK_SCRIPTS: ExternalScript[] = [
  {
    id: 's1',
    name: 'Huawei OLT - Contar ONUs (Bee Solutions)',
    description: 'Conta ONUs por status usando snmpwalk e grep avançado. Requer snmpwalk instalado.',
    language: 'bash',
    code: `#!/bin/bash

#Desenvolvido por: Bee Solutions
#Autor: Fernando Almondes
#Data: 14/10/2023 13:47

COMMUNITY=$1
IP=$2
PON=$3
STATUS=$4
PORTA_SNMP=$5

#Total de ONUs Online
snmpwalk -v2c -c $COMMUNITY $IP:"$PORTA_SNMP" .1.3.6.1.4.1.2011.6.128.1.1.2.46.1.15."$PON" | grep -v 'No Such' | awk '{print $4}' | grep "$STATUS" | wc -l`,
    parameters: ['COMMUNITY', 'IP', 'PON', 'STATUS', 'PORTA_SNMP']
  },
  {
    id: 's2',
    name: 'Check Latência ICMP Avançado',
    description: 'Realiza ping com payload customizado e retorna jitter médio.',
    language: 'python',
    code: `import sys
import subprocess
import re

target = sys.argv[1]
count = int(sys.argv[2])

# Simulação de lógica Python
print(f"Pinging {target} {count} times...")
# ... lógica real aqui
`,
    parameters: ['TARGET_IP', 'COUNT']
  }
];

export const MOCK_TEMPLATES: SnmpTemplate[] = [
  {
    id: 't1', name: 'Cisco IOS XR (SNMPv2)', vendor: 'Cisco', description: 'Template padrão para roteadores ASR9k/NCS',
    items: [
      { name: 'CPU Usage', oid: '1.3.6.1.4.1.9.9.109.1.1.1.1.3', key: 'system.cpu.util', type: 'numeric', unit: '%', method: 'SNMP' },
      { name: 'Memory Free', oid: '1.3.6.1.4.1.9.9.48.1.1.1.6', key: 'vm.memory.size[free]', type: 'numeric', unit: 'Bytes', method: 'SNMP' },
      { name: 'Temperature', oid: '1.3.6.1.4.1.9.9.13.1.3.1.3', key: 'sensor.temp.chassis', type: 'numeric', unit: '°C', method: 'SNMP' }
    ]
  },
  {
    id: 't2', name: 'Huawei VRP (SNMPv3)', vendor: 'Huawei', description: 'Template para NE40/NE8000 Series',
    items: [
      { name: 'CPU Usage', oid: '1.3.6.1.4.1.2011.5.25.31.1.1.1.1.5', key: 'system.cpu.util', type: 'numeric', unit: '%', method: 'SNMP' },
      { name: 'Optical TX Power', oid: '1.3.6.1.4.1.2011.5.25.31.1.1.3.1.8', key: 'interface.optic.tx', type: 'numeric', unit: 'dBm', method: 'SNMP' }
    ]
  },
  {
    id: 't3', name: 'MikroTik RouterOS', vendor: 'MikroTik', description: 'CCR/CHR Monitoring',
    items: [
      { name: 'CPU Load', oid: '1.3.6.1.2.1.25.3.3.1.2', key: 'system.cpu.load', type: 'numeric', unit: '%', method: 'SNMP' },
      { name: 'Active Connections', oid: '1.3.6.1.4.1.14988.1.1.1.2.1.3', key: 'net.conn.count', type: 'numeric', unit: '', method: 'SNMP' }
    ]
  },
  {
    id: 't4', name: 'Linux Server (Net-SNMP)', vendor: 'Generic', description: 'Standard MIB-II for Linux',
    items: [
      { name: 'Load Average (1m)', oid: '1.3.6.1.4.1.2021.10.1.3.1', key: 'system.cpu.load[1m]', type: 'numeric', unit: '', method: 'SNMP' }
    ]
  },
  {
    id: 't5', name: 'Script Example Template', vendor: 'Custom', description: 'Template using External Scripts',
    items: [
        { 
            name: 'Total ONUs Online (Script)', 
            oid: '{$SNMP_COMMUNITY} {HOST.IP} 1 1 161', // Arguments passed to script
            key: 'onu.count.online', 
            type: 'numeric', 
            unit: '', 
            method: 'SCRIPT', 
            scriptId: 's1' 
        }
    ]
  }
];

export const MOCK_HOSTS: Host[] = [
  { 
    id: 'h1', name: 'br-sp-core-01', visibleName: 'Core SP (AS65000)', ip: '200.200.10.1', group: 'Núcleo', groups: ['Núcleo', 'Backbone'], status: HostStatus.UP, enabled: true, os: 'Cisco IOS XR', uptime: '120d', description: 'Roteador Core Principal', proxy: 'Servidor',
    interfaces: [{ id: 'if1', type: 'SNMP', ip: '200.200.10.1', dns: 'core01.sp.isp', port: '161', isDefault: true, useIp: true }],
    snmpProfile: { version: 'v2c', community: 'GuardianReadOnly', port: 161, templateId: 't1' }
  },
  { 
    id: 'h2', name: 'br-rj-borda-02', visibleName: 'Borda RJ', ip: '200.200.10.5', group: 'Borda', groups: ['Borda'], status: HostStatus.UP, enabled: true, os: 'Juniper Junos', uptime: '45d', description: 'Borda para PTT-RJ', proxy: 'Servidor',
    interfaces: [{ id: 'if1', type: 'SNMP', ip: '200.200.10.5', dns: '', port: '161', isDefault: true, useIp: true }],
    snmpProfile: { version: 'v3', community: '', port: 161, templateId: 't1' } 
  },
  { 
    id: 'h3', name: 'us-mia-gw-01', visibleName: 'Gateway Miami', ip: '198.51.100.2', group: 'Borda Int.', groups: ['Borda Int.'], status: HostStatus.WARNING, enabled: true, os: 'Huawei VRP', uptime: '12d', description: 'Saída Internacional', proxy: 'Servidor',
    interfaces: [{ id: 'if1', type: 'SNMP', ip: '198.51.100.2', dns: '', port: '161', isDefault: true, useIp: true }],
    snmpProfile: { version: 'v3', community: '', port: 161, templateId: 't2' }
  },
  { 
    id: 'h4', name: 'cdn-cache-05', visibleName: 'Cache Google 05', ip: '10.0.50.5', group: 'CDN', groups: ['CDN'], status: HostStatus.UP, enabled: true, os: 'Linux', uptime: '88d', description: 'Servidor GGC', proxy: 'Proxy-01',
    interfaces: [{ id: 'if1', type: 'AGENT', ip: '10.0.50.5', dns: '', port: '10050', isDefault: true, useIp: true }],
    snmpProfile: { version: 'v2c', community: 'public', port: 161, templateId: 't4' }
  },
  { 
    id: 'h5', name: 'dns-auth-01', visibleName: 'DNS Autoritativo', ip: '10.0.60.1', group: 'Serviços', groups: ['Serviços'], status: HostStatus.UP, enabled: true, os: 'Linux', uptime: '200d', description: 'DNS Master', proxy: 'Servidor',
    interfaces: [{ id: 'if1', type: 'AGENT', ip: '10.0.60.1', dns: '', port: '10050', isDefault: true, useIp: true }],
    snmpProfile: { version: 'v2c', community: 'public', port: 161, templateId: 't4' }
  },
  { 
    id: 'h6', name: 'cliente-cpe-99', visibleName: 'CPE João', ip: '192.168.200.20', group: 'CPE', groups: ['CPE', 'Fibra'], status: HostStatus.DOWN, enabled: true, os: 'MikroTik', uptime: '0d', description: 'Roteador do cliente', proxy: 'Proxy-02',
    interfaces: [{ id: 'if1', type: 'SNMP', ip: '192.168.200.20', dns: '', port: '161', isDefault: true, useIp: true }],
    snmpProfile: { version: 'v2c', community: 'private', port: 161, templateId: 't3' }
  },
];

export const MOCK_EVENTS: Event[] = [
  { id: 'e1', hostId: 'h3', hostName: 'us-mia-gw-01', description: 'Flap de Sessão BGP - Peer AS15169', severity: Severity.HIGH, timestamp: '27/10/2023 09:15:00', acknowledged: false },
  { id: 'e2', hostId: 'h6', hostName: 'cliente-cpe-99', description: 'Perda de Sinal Óptico (LOS)', severity: Severity.AVERAGE, timestamp: '27/10/2023 08:30:00', acknowledged: true },
  { id: 'e3', hostId: 'h1', hostName: 'br-sp-core-01', description: 'Erros de entrada aumentando na interface Xe-0/0/0', severity: Severity.WARNING, timestamp: '27/10/2023 07:45:00', acknowledged: false },
];

export const TOPOLOGY_NODES: TopologyNode[] = [
  { id: 'n1', name: 'IX.br SP', type: 'cloud', status: HostStatus.UP, x: 400, y: 50 },
  { id: 'n2', name: 'Core SP', type: 'router', status: HostStatus.UP, x: 400, y: 150 },
  { id: 'n3', name: 'Core RJ', type: 'router', status: HostStatus.UP, x: 250, y: 250 },
  { id: 'n4', name: 'Miami GW', type: 'router', status: HostStatus.WARNING, x: 550, y: 250 },
  { id: 'n5', name: 'Farm CDN', type: 'server', status: HostStatus.UP, x: 200, y: 350 },
  { id: 'n6', name: 'Acesso RJ', type: 'switch', status: HostStatus.UP, x: 600, y: 350 },
  { id: 'n7', name: 'Corporativo', type: 'server', status: HostStatus.DOWN, x: 300, y: 350 },
];

export const TOPOLOGY_LINKS: TopologyLink[] = [
  { source: 'n1', target: 'n2', bandwidth: '100Gbps' },
  { source: 'n2', target: 'n3', bandwidth: '40Gbps' },
  { source: 'n2', target: 'n4', bandwidth: '40Gbps' },
  { source: 'n3', target: 'n5', bandwidth: '20Gbps' },
  { source: 'n3', target: 'n7', bandwidth: '10Gbps' },
  { source: 'n4', target: 'n6', bandwidth: '10Gbps' },
];

// --- GEO MAP MOCK DATA (São Paulo) ---

export const MOCK_GEO_NODES: GeoNode[] = [
  { id: 'gn1', name: 'POP Paulista', type: 'router', status: HostStatus.UP, lat: -23.563, lng: -46.654, metrics: { cpu: 25, temp: 42, memory: 40, trafficIn: 45000, trafficOut: 42000 } },
  { id: 'gn2', name: 'Data Center Berrini', type: 'pop', status: HostStatus.UP, lat: -23.600, lng: -46.696, metrics: { cpu: 15, temp: 22, memory: 60, trafficIn: 120000, trafficOut: 110000 } },
  { id: 'gn3', name: 'OLT Centro', type: 'olt', status: HostStatus.WARNING, lat: -23.548, lng: -46.636, metrics: { cpu: 45, temp: 55, memory: 35, trafficIn: 8500, trafficOut: 1200 } },
  { id: 'gn4', name: 'Torre Rádio ZL', type: 'radio', status: HostStatus.UP, lat: -23.550, lng: -46.550, metrics: { cpu: 80, temp: 65, memory: 90, trafficIn: 450, trafficOut: 400 } },
  { id: 'gn5', name: 'Switch Agg Tatuapé', type: 'switch', status: HostStatus.DOWN, lat: -23.540, lng: -46.575, metrics: { cpu: 0, temp: 0, memory: 0, trafficIn: 0, trafficOut: 0 } },
];

export const MOCK_GEO_LINKS: GeoLink[] = [
  { id: 'gl1', sourceId: 'gn2', targetId: 'gn1', type: 'fiber', usage: 45, capacity: '100G' },
  { id: 'gl2', sourceId: 'gn1', targetId: 'gn3', type: 'fiber', usage: 78, capacity: '40G' },
  { id: 'gl3', sourceId: 'gn3', targetId: 'gn4', type: 'radio', usage: 92, capacity: '1G' },
  { id: 'gl4', sourceId: 'gn1', targetId: 'gn5', type: 'fiber', usage: 0, capacity: '10G' },
];

// Traffic in Gbps
export const TRAFFIC_METRICS: MetricPoint[] = [
  { time: '10:00', value: 120 },
  { time: '10:05', value: 145 },
  { time: '10:10', value: 180 },
  { time: '10:15', value: 250 },
  { time: '10:20', value: 480 }, // Spike
  { time: '10:25', value: 510 }, // Spike
  { time: '10:30', value: 490 }, // Spike
  { time: '10:35', value: 260 },
  { time: '10:40', value: 190 },
  { time: '10:45', value: 150 },
];

export const MOCK_FLOWS: Flow[] = [
  { id: 'f1', src_ip: '45.22.19.11', dst_ip: '200.200.10.50', src_port: 443, dst_port: 54322, bytes: 1500000, packets: 1200, proto: 'TCP', asn_src: 15169, asn_dst: 26599, timestamp: '10:45:01', interface: 'Xe-0/0/1' },
  { id: 'f2', src_ip: '192.168.1.55', dst_ip: '8.8.8.8', src_port: 33211, dst_port: 53, bytes: 500, packets: 2, proto: 'UDP', asn_src: 26599, asn_dst: 15169, timestamp: '10:45:02', interface: 'Ge-0/0/5' },
  { id: 'f3', src_ip: '103.22.15.99', dst_ip: '200.200.10.10', src_port: 0, dst_port: 80, bytes: 90000000, packets: 50000, proto: 'TCP', asn_src: 4134, asn_dst: 26599, timestamp: '10:45:03', interface: 'Xe-0/1/0' }, // Suspicious
  { id: 'f4', src_ip: '185.11.12.13', dst_ip: '200.200.10.10', src_port: 0, dst_port: 80, bytes: 85000000, packets: 48000, proto: 'TCP', asn_src: 4134, asn_dst: 26599, timestamp: '10:45:03', interface: 'Xe-0/1/0' }, // Suspicious
];

export const MOCK_DDOS: DDoSEvent[] = [
  { id: 'd1', type: 'SYN Flood', severity: 'critical', target_ip: '200.200.10.10', mbps: 8500, pps: 250000, status: 'mitigating', started_at: '10:40:15' },
  { id: 'd2', type: 'Amplificação UDP (NTP)', severity: 'medium', target_ip: '200.200.12.55', mbps: 450, pps: 15000, status: 'active', started_at: '10:44:00' },
];

export const MOCK_INTERNAL_THREATS: InternalThreat[] = [
  { id: 'it1', ip: '100.64.55.12', customer: 'João da Silva (CPE-204)', risk_score: 95, pattern: 'Mirai Botnet Outbound (Scanning)', pps_out: 4500, status: 'active' },
  { id: 'it2', ip: '100.64.12.99', customer: 'Empresa XYZ Ltda', risk_score: 85, pattern: 'SMTP Spam Massivo (Port 25)', pps_out: 120, status: 'active' },
  { id: 'it3', ip: '100.64.88.4', customer: 'Lan House Gamer', risk_score: 70, pattern: 'SSDP Reflection Source', pps_out: 15000, status: 'mitigated' },
  { id: 'it4', ip: '100.64.33.22', customer: 'Condomínio Solar', risk_score: 60, pattern: 'DNS Tunneling / Mining', pps_out: 80, status: 'active' },
];

export const ELASTIC_INDICES: ElasticIndexStats[] = [
  { name: 'flows-2023.10.27', docs: 45000000, size: '25GB', health: 'green' },
  { name: 'events-2023.10.27', docs: 12000, size: '500MB', health: 'green' },
  { name: 'anomalies-2023.10', docs: 45, size: '2MB', health: 'yellow' },
  { name: 'syslog-2023.10.27', docs: 850000, size: '1.2GB', health: 'green' },
];

// --- NOC Mock Data ---

export const MOCK_BGP_SESSIONS: BgpSession[] = [
  { id: 'bgp1', peerIp: '200.100.50.1', asn: 15169, asnName: 'GOOGLE LLC', status: 'Established', uptime: '120d 05h', prefixesReceived: 45, prefixesSent: 15, description: 'PNI Google SP' },
  { id: 'bgp2', peerIp: '187.16.200.1', asn: 26162, asnName: 'IX.br (PTT-SP)', status: 'Established', uptime: '45d 12h', prefixesReceived: 95420, prefixesSent: 420, description: 'PTT Metro SP' },
  { id: 'bgp3', peerIp: '4.2.2.1', asn: 3356, asnName: 'LEVEL3 (LUMEN)', status: 'Established', uptime: '88d 02h', prefixesReceived: 915200, prefixesSent: 420, description: 'Transito IP - Link 01' },
  { id: 'bgp4', peerIp: '200.222.10.5', asn: 2906, asnName: 'NETFLIX-AS', status: 'Idle', uptime: '0d 00h', prefixesReceived: 0, prefixesSent: 0, description: 'PNI Netflix (Down)' },
  { id: 'bgp5', peerIp: '198.32.12.1', asn: 6939, asnName: 'HURRICANE ELECTRIC', status: 'Established', uptime: '200d 01h', prefixesReceived: 120500, prefixesSent: 420, description: 'Transito IPv6' },
];

export const MOCK_OLT_PONS: OltPonStatus[] = [
  { id: 'pon1', oltName: 'OLT-HUAWEI-01', slotPort: '0/1/0', totalOnus: 128, onlineOnus: 125, offlineOnus: 3, rxPowerAvg: -19.5, status: 'Normal' },
  { id: 'pon2', oltName: 'OLT-HUAWEI-01', slotPort: '0/1/1', totalOnus: 120, onlineOnus: 110, offlineOnus: 10, rxPowerAvg: -22.1, status: 'Normal' },
  { id: 'pon3', oltName: 'OLT-HUAWEI-01', slotPort: '0/1/2', totalOnus: 128, onlineOnus: 128, offlineOnus: 0, rxPowerAvg: -26.5, status: 'Critical' }, // High attenuation
  { id: 'pon4', oltName: 'OLT-ZTE-02', slotPort: '1/1/4', totalOnus: 64, onlineOnus: 62, offlineOnus: 2, rxPowerAvg: -18.2, status: 'Normal' },
  { id: 'pon5', oltName: 'OLT-ZTE-02', slotPort: '1/1/5', totalOnus: 64, onlineOnus: 58, offlineOnus: 6, rxPowerAvg: -19.0, status: 'Saturation' }, // Almost full
];

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Admin Root', email: 'admin@guardian.isp', role: UserRole.ADMIN, lastLogin: 'Hoje, 09:00', status: 'active' },
  { id: 'u2', name: 'Operador NOC 1', email: 'noc1@guardian.isp', role: UserRole.NOC_L1, lastLogin: 'Hoje, 08:30', status: 'active' },
  { id: 'u3', name: 'Engenheiro Sênior', email: 'eng@guardian.isp', role: UserRole.NOC_L2, lastLogin: 'Ontem', status: 'inactive' },
  { id: 'u4', name: 'Auditor Externo', email: 'audit@external.com', role: UserRole.VIEWER, lastLogin: '3 dias atrás', status: 'active' },
];

// Available SNMP Metrics for Edit Mode
export const AVAILABLE_METRICS: SnmpMetricOption[] = [
  // Standard SNMP
  { id: 'ifInOctets', label: 'Tráfego Entrada (Download)', oid: '1.3.6.1.2.1.2.2.1.10', unit: 'Gbps' },
  { id: 'ifOutOctets', label: 'Tráfego Saída (Upload)', oid: '1.3.6.1.2.1.2.2.1.16', unit: 'Gbps' },
  { id: 'ifErrors', label: 'Erros de Interface (CRC/Frame)', oid: '1.3.6.1.2.1.2.2.1.14', unit: 'Err/s' },
  { id: 'cpuLoad', label: 'Uso de CPU', oid: '1.3.6.1.4.1.9.9.109.1.1.1.1.3', unit: '%' },
  { id: 'memUsed', label: 'Uso de Memória', oid: '1.3.6.1.4.1.9.9.48.1.1.1.5', unit: '%' },
  { id: 'temp', label: 'Temperatura Chassis', oid: '1.3.6.1.4.1.9.9.13.1.3.1.3', unit: '°C' },
  
  // DDoS Specific
  { id: 'xmasFlags', label: 'X-Mas Flags (Scan)', oid: 'ddos-metric-01', unit: 'pps' },
  { id: 'halfOpen', label: 'Sessões Half-Open (SYN)', oid: 'ddos-metric-02', unit: 'count' },
  { id: 'icmpVolume', label: 'Volume ICMP', oid: 'ddos-metric-03', unit: 'Mbps' },
  { id: 'topConsumers', label: 'Top 5 Consumo IP', oid: 'ddos-metric-04', unit: 'Mbps' },
  { id: 'halfOpenSrc', label: 'Fontes Half-Open', oid: 'ddos-metric-05', unit: 'IPs' },
];

export const BGP_STATS = {
  uptime: '45d 12h',
  routes_v4: 925102,
  routes_v6: 185400,
  peers_up: 12,
  peers_down: 1
};

// --- Flow Analysis Mock Data ---

export const MOCK_CDN_STATS: CdnStats[] = [
  { name: 'Google / YouTube', share: 35, valueGbps: 154, color: '#ef4444' }, // Red
  { name: 'Netflix', share: 22, valueGbps: 96.8, color: '#E50914' }, // Netflix Red
  { name: 'Meta (FB/Insta)', share: 18, valueGbps: 79.2, color: '#0668E1' }, // FB Blue
  { name: 'Akamai', share: 10, valueGbps: 44, color: '#FF9900' }, // Akamai Orange
  { name: 'Microsoft', share: 8, valueGbps: 35.2, color: '#00A4EF' }, // MS Blue
  { name: 'GloboPlay', share: 5, valueGbps: 22, color: '#F47920' }, // Globo Orange
  { name: 'Outros', share: 2, valueGbps: 8.8, color: '#64748b' }, // Gray
];

export const MOCK_APP_STATS: AppStats[] = [
  { name: 'YouTube', category: 'Video', trafficGbps: 110, color: '#FF0000' },
  { name: 'Netflix', category: 'Video', trafficGbps: 96.8, color: '#E50914' },
  { name: 'Instagram', category: 'Social', trafficGbps: 45, color: '#E1306C' },
  { name: 'TikTok', category: 'Video', trafficGbps: 42, color: '#00f2ea' },
  { name: 'Facebook', category: 'Social', trafficGbps: 34, color: '#1877F2' },
  { name: 'WhatsApp', category: 'Social', trafficGbps: 28, color: '#25D366' },
  { name: 'PlayStation Net', category: 'Gaming', trafficGbps: 25, color: '#00439C' },
  { name: 'Xbox Live', category: 'Gaming', trafficGbps: 22, color: '#107C10' },
];

export const MOCK_ASN_STATS: AsnStats[] = [
  { asn: 15169, name: 'GOOGLE LLC', trafficGbps: 154, direction: 'Inbound' },
  { asn: 2906, name: 'NETFLIX-AS', trafficGbps: 96.8, direction: 'Inbound' },
  { asn: 32934, name: 'FACEBOOK', trafficGbps: 79.2, direction: 'Inbound' },
  { asn: 20940, name: 'AKAMAI-AS', trafficGbps: 44, direction: 'Inbound' },
  { asn: 8075, name: 'MICROSOFT-CORP', trafficGbps: 35.2, direction: 'Inbound' },
  { asn: 28666, name: 'GLOBO-COM', trafficGbps: 22, direction: 'Inbound' },
  { asn: 13335, name: 'CLOUDFLARE', trafficGbps: 18, direction: 'Inbound' },
  { asn: 26599, name: 'TELEFONICA', trafficGbps: 15, direction: 'Outbound' },
  { asn: 27699, name: 'TELECOM-SP', trafficGbps: 12, direction: 'Outbound' },
  { asn: 1234, name: 'CLARO-NET', trafficGbps: 8, direction: 'Outbound' },
];

export const MOCK_GEO_STATS: GeoStats[] = [
  { country: 'Brasil', city: 'São Paulo', trafficGbps: 180, percentage: 41 },
  { country: 'Brasil', city: 'Rio de Janeiro', trafficGbps: 85, percentage: 19 },
  { country: 'EUA', city: 'Miami', trafficGbps: 65, percentage: 15 },
  { country: 'EUA', city: 'New York', trafficGbps: 40, percentage: 9 },
  { country: 'Brasil', city: 'Fortaleza', trafficGbps: 35, percentage: 8 },
  { country: 'Europa', city: 'Frankfurt', trafficGbps: 15, percentage: 3 },
];

export const MOCK_DNS_STATS: DnsStats[] = [
  { server: 'DNS Recursivo 01 (Bind)', queriesPerSec: 12500, latencyMs: 2, status: 'Healthy' },
  { server: 'DNS Recursivo 02 (Unbound)', queriesPerSec: 11200, latencyMs: 3, status: 'Healthy' },
  { server: 'DNS Autoritativo (Master)', queriesPerSec: 450, latencyMs: 1, status: 'Healthy' },
  { server: 'DNS Cache (Google Mirror)', queriesPerSec: 8500, latencyMs: 12, status: 'Degraded' },
];

export const MOCK_CGNAT_STATS: CgnatStats[] = [
  { ip: '100.64.12.55', customer: 'João Silva Fibra', plan: '500MB', downloadGb: 450, uploadGb: 22, sessions: 850 },
  { ip: '100.64.88.12', customer: 'Lan House Gamer Pro', plan: '1GB', downloadGb: 890, uploadGb: 150, sessions: 4200 },
  { ip: '100.64.45.3', customer: 'Condomínio Solar', plan: '1GB Dedicado', downloadGb: 1200, uploadGb: 600, sessions: 12500 },
  { ip: '100.64.10.99', customer: 'Maria Oliveira', plan: '300MB', downloadGb: 210, uploadGb: 5, sessions: 120 },
  { ip: '100.64.112.4', customer: 'Mercado Central', plan: '600MB', downloadGb: 150, uploadGb: 350, sessions: 2200 }, // High upload (cameras?)
  { ip: '100.64.15.11', customer: 'Pedro Tech', plan: '800MB', downloadGb: 680, uploadGb: 40, sessions: 1500 },
];

export const MOCK_PORT_STATS: PortStats[] = [
  { port: 443, service: 'HTTPS / QUIC', proto: 'TCP/UDP', bytesGb: 280, packetsM: 25 },
  { port: 80, service: 'HTTP', proto: 'TCP', bytesGb: 45, packetsM: 5 },
  { port: 53, service: 'DNS', proto: 'UDP', bytesGb: 2, packetsM: 35 }, // High packet rate!
  { port: 4500, service: 'IPSec NAT-T', proto: 'UDP', bytesGb: 18, packetsM: 3 },
  { port: 22, service: 'SSH', proto: 'TCP', bytesGb: 0.5, packetsM: 1 },
  { port: 3074, service: 'Xbox Live', proto: 'UDP', bytesGb: 12, packetsM: 2 },
];

export const MOCK_ATTACKED_PORTS: AttackedPort[] = [
  { id: 'ap1', port: 123, service: 'NTP (Amplification)', proto: 'UDP', mbps: 4500, pps: 850000, risk: 'critical' },
  { id: 'ap2', port: 80, service: 'HTTP (Flood)', proto: 'TCP', mbps: 2200, pps: 450000, risk: 'high' },
  { id: 'ap3', port: 443, service: 'HTTPS (SSL Exhausion)', proto: 'TCP', mbps: 1500, pps: 120000, risk: 'high' },
  { id: 'ap4', port: 53, service: 'DNS (Reflection)', proto: 'UDP', mbps: 900, pps: 600000, risk: 'medium' },
  { id: 'ap5', port: 1900, service: 'SSDP', proto: 'UDP', mbps: 650, pps: 95000, risk: 'medium' },
];

export const MOCK_ICMP_EVENTS: IcmpEvent[] = [
  { id: 'ic1', timestamp: '10:45:12', src_ip: '45.231.12.99', dst_ip: '200.200.10.1', type: 'Echo Request (Ping)', message: 'TTL Expired' },
  { id: 'ic2', timestamp: '10:45:13', src_ip: '185.220.101.5', dst_ip: '200.200.10.1', type: 'Dest Unreachable', message: 'Port Unreachable' },
  { id: 'ic3', timestamp: '10:45:14', src_ip: '103.22.15.42', dst_ip: '200.200.12.55', type: 'Echo Request (Ping)', message: 'Jumbo Frame detected' },
  { id: 'ic4', timestamp: '10:45:15', src_ip: '8.8.8.8', dst_ip: '192.168.10.5', type: 'Time Exceeded', message: 'Transit Delay' },
  { id: 'ic5', timestamp: '10:45:15', src_ip: '94.102.55.12', dst_ip: '200.200.10.10', type: 'Redirect', message: 'Redirect Datagram for Host' },
];