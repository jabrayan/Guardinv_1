

export enum Severity {
  INFORMATION = 'INFORMATION',
  WARNING = 'WARNING',
  AVERAGE = 'AVERAGE',
  HIGH = 'HIGH',
  DISASTER = 'DISASTER',
}

export enum HostStatus {
  UP = 'UP',
  DOWN = 'DOWN',
  UNREACHABLE = 'UNREACHABLE',
  MAINTENANCE = 'MAINTENANCE',
  WARNING = 'WARNING',
}

export interface ExternalScript {
  id: string;
  name: string;
  description: string;
  language: 'bash' | 'python' | 'perl';
  code: string;
  parameters: string[]; // List of expected params descriptions
}

export interface SnmpItem {
  name: string;
  oid: string; // If method is SCRIPT, this field stores the Arguments
  key: string; // Zabbix compatibility key
  type: 'numeric' | 'string' | 'text';
  unit?: string;
  method?: 'SNMP' | 'SCRIPT'; // Default is SNMP
  scriptId?: string; // ID of the ExternalScript if method is SCRIPT
}

export interface SnmpItemPrototype extends SnmpItem {
  // Item prototype specific fields can go here if needed
}

export interface SnmpDiscoveryRule {
  name: string;
  type: string; // e.g., SNMP_AGENT
  oid: string;
  key: string;
  itemPrototypes: SnmpItemPrototype[];
}

export interface SnmpTemplate {
  id: string;
  name: string;
  description: string;
  vendor: string;
  items: SnmpItem[];
  discoveryRules?: SnmpDiscoveryRule[];
}

export interface MaintenanceWindow {
  active: boolean;
  startTime: string;
  endTime: string;
  description: string;
  user: string;
}

export interface HostInterface {
  id: string;
  type: 'SNMP' | 'AGENT' | 'JMX' | 'IPMI';
  ip: string;
  dns: string;
  port: string;
  isDefault: boolean;
  useIp: boolean; // Connect via IP (true) or DNS (false)
}

export interface Host {
  id: string;
  name: string;
  visibleName: string;
  ip: string; // Primary IP (derived from default interface)
  group: string; // Main group
  groups: string[]; // List of groups
  status: HostStatus;
  enabled: boolean;
  os: string;
  uptime: string;
  description: string;
  proxy: string; // 'Server' or Proxy Name
  
  // Interface Configuration
  interfaces: HostInterface[];

  // SNMP Config (Global for host or per interface, keeping simplified for now)
  snmpProfile: {
    version: 'v1' | 'v2c' | 'v3';
    community: string;
    port: number; // Default port
    templateId: string;
  };
  
  maintenance?: MaintenanceWindow;
}

export interface MetricPoint {
  time: string;
  value: number;
  // Optional fields for categorical data (Pie charts)
  name?: string;
}

export interface Event {
  id: string;
  hostId: string;
  hostName: string;
  description: string;
  severity: Severity;
  timestamp: string;
  acknowledged: boolean;
}

export interface TopologyNode {
  id: string;
  name: string;
  type: 'router' | 'switch' | 'server' | 'cloud';
  status: HostStatus;
  x: number;
  y: number;
}

export interface TopologyLink {
  source: string;
  target: string;
  bandwidth: string;
}

// --- Map / Geo Types ---

export interface GeoNode {
  id: string;
  name: string;
  type: 'router' | 'switch' | 'olt' | 'radio' | 'pop';
  status: HostStatus;
  lat: number;
  lng: number;
  metrics: {
    cpu: number; // %
    temp: number; // Celsius
    memory: number; // %
    trafficIn: number; // Mbps
    trafficOut: number; // Mbps
  };
}

export interface GeoLink {
  id: string;
  sourceId: string;
  targetId: string;
  type: 'fiber' | 'radio' | 'copper';
  usage: number; // %
  capacity: string; // e.g. "10G"
}

// --- ISP / Flow Specific Types ---

export interface Flow {
  id: string;
  src_ip: string;
  dst_ip: string;
  src_port: number;
  dst_port: number;
  bytes: number;
  packets: number;
  proto: 'TCP' | 'UDP' | 'ICMP' | 'ESP';
  asn_src: number;
  asn_dst: number;
  timestamp: string;
  interface: string;
}

export interface DDoSEvent {
  id: string;
  type: string; // e.g., 'SYN Flood', 'UDP Amplification'
  severity: 'low' | 'medium' | 'high' | 'critical';
  target_ip: string;
  mbps: number;
  pps: number;
  status: 'active' | 'mitigating' | 'mitigated';
  started_at: string;
  mitigation_strategy?: string;
}

export interface InternalThreat {
  id: string;
  ip: string; // CGNAT IP
  customer: string;
  risk_score: number; // 0-100
  pattern: string; // e.g. "Mirai Botnet Outbound", "SPAM SMTP"
  pps_out: number;
  status: 'active' | 'analyzing' | 'mitigated' | 'walled_garden';
  analysis_result?: string;
}

export interface ElasticIndexStats {
  name: string;
  docs: number;
  size: string;
  health: 'green' | 'yellow' | 'red';
}

// --- NOC Dashboard Specific Types (BGP & OLT) ---

export interface BgpSession {
  id: string;
  peerIp: string;
  asn: number;
  asnName: string;
  status: 'Established' | 'Active' | 'Idle' | 'Connect' | 'OpenSent';
  uptime: string;
  prefixesReceived: number;
  prefixesSent: number;
  description: string;
}

export interface OltPonStatus {
  id: string;
  oltName: string;
  slotPort: string; // e.g. "0/1/0"
  totalOnus: number;
  onlineOnus: number;
  offlineOnus: number;
  rxPowerAvg: number; // Average dBm
  status: 'Normal' | 'Saturation' | 'Critical' | 'Empty';
}

// --- Flow Analysis Statistics ---

export interface AppStats {
  name: string;
  category: 'Social' | 'Video' | 'Gaming' | 'Web' | 'Other';
  trafficGbps: number;
  color: string;
}

export interface CdnStats {
  name: string;
  share: number; // percentage
  valueGbps: number;
  color: string;
}

export interface AsnStats {
  asn: number;
  name: string;
  trafficGbps: number;
  direction: 'Inbound' | 'Outbound';
}

export interface GeoStats {
  country: string;
  city: string;
  trafficGbps: number;
  percentage: number;
}

export interface DnsStats {
  server: string;
  queriesPerSec: number;
  latencyMs: number;
  status: 'Healthy' | 'Degraded';
}

export interface CgnatStats {
  ip: string;
  customer: string;
  plan: string; // e.g., '500MB', '1GB'
  downloadGb: number;
  uploadGb: number;
  sessions: number;
}

export interface PortStats {
  port: number;
  service: string;
  proto: string;
  bytesGb: number;
  packetsM: number;
}

export interface AttackedPort {
  id: string;
  port: number;
  proto: string;
  service: string;
  mbps: number;
  pps: number;
  risk: 'critical' | 'high' | 'medium';
}

// --- DDoS Specific Types ---

export interface IcmpEvent {
  id: string;
  timestamp: string;
  src_ip: string;
  dst_ip: string;
  type: string;
  message: string;
}

// --- User Management Types ---

export enum UserRole {
  ADMIN = 'ADMIN',
  NOC_L1 = 'NOC_L1',
  NOC_L2 = 'NOC_L2',
  VIEWER = 'VIEWER',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  lastLogin: string;
  status: 'active' | 'inactive';
}

// --- Chart Customization Types ---

export interface SnmpMetricOption {
  id: string;
  label: string;
  oid: string; // Simulated OID
  unit: string;
}

export interface ChartConfig {
  // Data Source
  hostId: string;
  metricId: string;
  title: string;
  
  // Visuals
  color: string;
  type: 'line' | 'area' | 'bar' | 'pie' | 'gauge' | 'bargauge' | 'table';
  curveType: 'monotone' | 'linear' | 'step';
  strokeWidth: number;
  showGrid: boolean;
  fillOpacity: number;
  
  // Thresholds / Gauge Limits
  thresholdWarning?: number;
  thresholdCritical?: number;
  min?: number;
  max?: number;
}

export interface StatConfig {
  title: string;
  value: string | number;
  subValue?: string;
  color: string; // Background color class or hex
  icon?: string;
}

export interface TextConfig {
  title?: string;
  content: string; // Markdown or HTML
  transparent?: boolean;
}

export interface DashboardWidget {
  id: string;
  type: 'chart' | 'stat' | 'text';
  layout: {
    w: 'full' | 'half' | 'quarter' | 'third'; // Width
    h: number; // Height in pixels (approx)
  };
  // Only one of these will be present based on type
  chartConfig?: ChartConfig;
  statConfig?: StatConfig;
  textConfig?: TextConfig;
}

export interface Dashboard {
  id: string;
  title: string;
  category: string;
  icon: string; // Lucide icon name
  widgets: DashboardWidget[];
}

// --- Reporting Types ---

export interface ReportConfig {
  hostId: string;
  metricId: string;
  period: '24h' | '7d' | '30d';
  includeCharts: boolean;
  includeAiAnalysis: boolean;
}

export interface GeneratedReport {
  id: string;
  title: string;
  dateGenerated: string;
  period: string;
  hostName: string;
  metricName: string;
  data: MetricPoint[];
  stats: {
    min: number;
    max: number;
    avg: number;
    current: number;
    unit: string;
  };
  aiSummary?: string;
}