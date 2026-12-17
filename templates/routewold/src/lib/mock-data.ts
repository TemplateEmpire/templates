/* DEMO_CONTENT
 * Routewold — fleet-logistics mock fixtures.
 *
 * VEHICLES, DRIVERS, ROUTES, SHIPMENTS, HOURS_OF_SERVICE, and
 * INSPECTION_REPORTS below are fictional. Replace with real API
 * calls (e.g. `fetch('/api/shipments')`) before publishing.
 *
 * Approved placeholder driver names per DEMO_CONTENT.md:
 *   Mateo Silva · Aisha Khan · Dmitri Ivanov · Sarah Jenkins ·
 *   Wei Chen · Jamal Washington
 * ───────────────────────────────────────────────────────────────── */
// ─── Types ────────────────────────────────────────────────────────────────────

export type ShipmentStatus =
  | "pending"
  | "picked-up"
  | "in-transit"
  | "customs"
  | "out-for-delivery"
  | "delivered"
  | "delayed"
  | "failed";

export type VehicleStatus = "active" | "idle" | "maintenance" | "offline";

export type AlertSeverity = "critical" | "warning" | "info";

export type AlertType =
  | "delay"
  | "low-stock"
  | "maintenance"
  | "customs-hold"
  | "route-change";

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Vehicle {
  id: string;
  identifier: string;
  type: "van" | "truck" | "motorbike";
  driverId: string;
  status: VehicleStatus;
  location: GeoPoint;
  lastUpdate: string;
  currentRouteId: string | null;
  fuelPercent: number;
  odometer: number;
}

export interface Driver {
  id: string;
  name: string;
  initials: string;
  phone: string;
  rating: number;
  activeRouteId: string | null;
  deliveriesToday: number;
}

export interface RouteStop {
  order: number;
  address: string;
  shipmentId: string;
  eta: string;
  status: "pending" | "completed" | "skipped";
}

export interface Route {
  id: string;
  name: string;
  driverId: string;
  vehicleId: string;
  stops: RouteStop[];
  totalDistanceKm: number;
  estimatedDurationMin: number;
  startTime: string;
  status: "active" | "completed" | "planned";
  progressPercent: number;
}

export interface ShipmentEvent {
  timestamp: string;
  location: string;
  status: ShipmentStatus;
  note: string;
}

export interface Shipment {
  id: string;
  trackingId: string;
  description: string;
  originCity: string;
  destinationCity: string;
  status: ShipmentStatus;
  events: ShipmentEvent[];
  estimatedDelivery: string;
  weightKg: number;
  carrierId: string;
  routeId: string | null;
}

export interface WarehouseItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  quantityOnHand: number;
  minStockLevel: number;
  maxStockLevel: number;
  location: string;
  warehouseZone: string;
  lastUpdated: string;
  unitWeightKg: number;
}

export interface Alert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  message: string;
  entityId: string;
  entityType: "vehicle" | "shipment" | "route" | "warehouse-item";
  timestamp: string;
  acknowledged: boolean;
}

export interface FleetSummary {
  activeVehicles: number;
  totalVehicles: number;
  deliveriesToday: number;
  onTimePercent: number;
  totalDistanceKmToday: number;
  activeAlerts: number;
}

// ─── Vehicles ─────────────────────────────────────────────────────────────────

export const VEHICLES: Vehicle[] = [
  {
    id: "v1",
    identifier: "VHC-101",
    type: "truck",
    driverId: "d1",
    status: "active",
    location: { lat: 51.515, lng: -0.095 },
    lastUpdate: "2025-06-15T09:12:00Z",
    currentRouteId: "rt1",
    fuelPercent: 74,
    odometer: 184320,
  },
  {
    id: "v2",
    identifier: "VHC-102",
    type: "van",
    driverId: "d2",
    status: "active",
    location: { lat: 51.507, lng: -0.127 },
    lastUpdate: "2025-06-15T09:14:00Z",
    currentRouteId: "rt2",
    fuelPercent: 52,
    odometer: 68540,
  },
  {
    id: "v3",
    identifier: "VHC-103",
    type: "van",
    driverId: "d3",
    status: "idle",
    location: { lat: 51.534, lng: -0.072 },
    lastUpdate: "2025-06-15T08:45:00Z",
    currentRouteId: null,
    fuelPercent: 91,
    odometer: 42110,
  },
  {
    id: "v4",
    identifier: "VHC-104",
    type: "truck",
    driverId: "d4",
    status: "active",
    location: { lat: 51.499, lng: -0.178 },
    lastUpdate: "2025-06-15T09:10:00Z",
    currentRouteId: "rt3",
    fuelPercent: 38,
    odometer: 256780,
  },
  {
    id: "v5",
    identifier: "VHC-105",
    type: "van",
    driverId: "d5",
    status: "maintenance",
    location: { lat: 51.522, lng: -0.113 },
    lastUpdate: "2025-06-14T17:30:00Z",
    currentRouteId: null,
    fuelPercent: 60,
    odometer: 95670,
  },
  {
    id: "v6",
    identifier: "VHC-106",
    type: "motorbike",
    driverId: "d6",
    status: "active",
    location: { lat: 51.491, lng: -0.108 },
    lastUpdate: "2025-06-15T09:15:00Z",
    currentRouteId: "rt4",
    fuelPercent: 65,
    odometer: 21340,
  },
];

// ─── Drivers ──────────────────────────────────────────────────────────────────

export const DRIVERS: Driver[] = [
  {
    id: "d1",
    name: "Mateo Silva",
    initials: "MS",
    phone: "+44 7700 900001",
    rating: 4.9,
    activeRouteId: "rt1",
    deliveriesToday: 12,
  },
  {
    id: "d2",
    name: "Aisha Khan",
    initials: "AK",
    phone: "+44 7700 900002",
    rating: 4.7,
    activeRouteId: "rt2",
    deliveriesToday: 9,
  },
  {
    id: "d3",
    name: "Dmitri Ivanov",
    initials: "DI",
    phone: "+44 7700 900003",
    rating: 4.8,
    activeRouteId: null,
    deliveriesToday: 0,
  },
  {
    id: "d4",
    name: "Sarah Jenkins",
    initials: "SJ",
    phone: "+44 7700 900004",
    rating: 4.5,
    activeRouteId: "rt3",
    deliveriesToday: 7,
  },
  {
    id: "d5",
    name: "Wei Chen",
    initials: "WC",
    phone: "+44 7700 900005",
    rating: 4.6,
    activeRouteId: null,
    deliveriesToday: 0,
  },
  {
    id: "d6",
    name: "Jamal Washington",
    initials: "JW",
    phone: "+44 7700 900006",
    rating: 4.8,
    activeRouteId: "rt4",
    deliveriesToday: 18,
  },
];

// ─── Routes ───────────────────────────────────────────────────────────────────

export const ROUTES: Route[] = [
  {
    id: "rt1",
    name: "Route RT-001: Canary Wharf Loop",
    driverId: "d1",
    vehicleId: "v1",
    totalDistanceKm: 47.2,
    estimatedDurationMin: 210,
    startTime: "2025-06-15T07:00:00Z",
    status: "active",
    progressPercent: 58,
    stops: [
      {
        order: 1,
        address: "Depot, Stratford E15",
        shipmentId: "s1",
        eta: "07:00",
        status: "completed",
      },
      {
        order: 2,
        address: "14 Cabot Square, Canary Wharf",
        shipmentId: "s2",
        eta: "07:45",
        status: "completed",
      },
      {
        order: 3,
        address: "One Canada Square, E14",
        shipmentId: "s3",
        eta: "08:30",
        status: "completed",
      },
      {
        order: 4,
        address: "20 Churchill Place, E14",
        shipmentId: "s4",
        eta: "09:15",
        status: "pending",
      },
      {
        order: 5,
        address: "Westferry Circus, E14",
        shipmentId: "s5",
        eta: "10:30",
        status: "pending",
      },
    ],
  },
  {
    id: "rt2",
    name: "Route RT-002: Central Line Drops",
    driverId: "d2",
    vehicleId: "v2",
    totalDistanceKm: 31.5,
    estimatedDurationMin: 165,
    startTime: "2025-06-15T07:30:00Z",
    status: "active",
    progressPercent: 35,
    stops: [
      {
        order: 1,
        address: "Depot, Stratford E15",
        shipmentId: "s6",
        eta: "07:30",
        status: "completed",
      },
      {
        order: 2,
        address: "8 Liverpool Street, EC2M",
        shipmentId: "s7",
        eta: "08:10",
        status: "completed",
      },
      {
        order: 3,
        address: "30 St Mary Axe, EC3A",
        shipmentId: "s8",
        eta: "08:50",
        status: "pending",
      },
      {
        order: 4,
        address: "10 Fenchurch Street, EC3M",
        shipmentId: "s9",
        eta: "09:30",
        status: "pending",
      },
    ],
  },
  {
    id: "rt3",
    name: "Route RT-003: West London Freight",
    driverId: "d4",
    vehicleId: "v4",
    totalDistanceKm: 62.8,
    estimatedDurationMin: 300,
    startTime: "2025-06-15T06:30:00Z",
    status: "active",
    progressPercent: 25,
    stops: [
      {
        order: 1,
        address: "Depot, Stratford E15",
        shipmentId: "s10",
        eta: "06:30",
        status: "completed",
      },
      {
        order: 2,
        address: "Heathrow Cargo, TW6",
        shipmentId: "s11",
        eta: "08:00",
        status: "pending",
      },
      {
        order: 3,
        address: "Slough Trading Estate, SL1",
        shipmentId: "s12",
        eta: "09:15",
        status: "pending",
      },
      {
        order: 4,
        address: "Wembley Park Drive, HA9",
        shipmentId: "s1",
        eta: "10:30",
        status: "pending",
      },
    ],
  },
  {
    id: "rt4",
    name: "Route RT-004: South Bank Express",
    driverId: "d6",
    vehicleId: "v6",
    totalDistanceKm: 18.3,
    estimatedDurationMin: 95,
    startTime: "2025-06-15T08:00:00Z",
    status: "active",
    progressPercent: 70,
    stops: [
      {
        order: 1,
        address: "Depot, Bermondsey SE1",
        shipmentId: "s2",
        eta: "08:00",
        status: "completed",
      },
      {
        order: 2,
        address: "Tate Modern, SE1",
        shipmentId: "s3",
        eta: "08:20",
        status: "completed",
      },
      {
        order: 3,
        address: "Southbank Centre, SE1",
        shipmentId: "s4",
        eta: "08:40",
        status: "completed",
      },
      {
        order: 4,
        address: "Waterloo Station, SE1",
        shipmentId: "s5",
        eta: "09:05",
        status: "pending",
      },
    ],
  },
];

// ─── Shipments ────────────────────────────────────────────────────────────────

export const SHIPMENTS: Shipment[] = [
  {
    id: "s1",
    trackingId: "DSP-2024-0601",
    description: "Industrial pump assemblies × 4",
    originCity: "Birmingham",
    destinationCity: "London",
    status: "in-transit",
    weightKg: 340,
    carrierId: "c1",
    routeId: "rt1",
    estimatedDelivery: "2025-06-15",
    events: [
      {
        timestamp: "2025-06-14T18:00:00Z",
        location: "Birmingham Depot",
        status: "picked-up",
        note: "Collected from supplier",
      },
      {
        timestamp: "2025-06-14T20:30:00Z",
        location: "M1 Motorway, J15",
        status: "in-transit",
        note: "In transit: on schedule",
      },
      {
        timestamp: "2025-06-15T07:10:00Z",
        location: "Stratford Depot, E15",
        status: "in-transit",
        note: "Arrived at London hub, loaded on VHC-101",
      },
    ],
  },
  {
    id: "s2",
    trackingId: "DSP-2024-0602",
    description: "Server rack components × 2",
    originCity: "Manchester",
    destinationCity: "London",
    status: "out-for-delivery",
    weightKg: 95,
    carrierId: "c1",
    routeId: "rt2",
    estimatedDelivery: "2025-06-15",
    events: [
      {
        timestamp: "2025-06-14T09:00:00Z",
        location: "Manchester Warehouse",
        status: "picked-up",
        note: "Collected",
      },
      {
        timestamp: "2025-06-14T14:20:00Z",
        location: "M6 Motorway",
        status: "in-transit",
        note: "En route to London",
      },
      {
        timestamp: "2025-06-15T07:30:00Z",
        location: "Stratford Hub",
        status: "out-for-delivery",
        note: "Loaded on VHC-102: final delivery",
      },
    ],
  },
  {
    id: "s3",
    trackingId: "DSP-2024-0603",
    description: "Pharmaceutical cold-chain cargo",
    originCity: "Rotterdam",
    destinationCity: "London",
    status: "customs",
    weightKg: 210,
    carrierId: "c2",
    routeId: null,
    estimatedDelivery: "2025-06-16",
    events: [
      {
        timestamp: "2025-06-13T11:00:00Z",
        location: "Rotterdam Port",
        status: "picked-up",
        note: "Cleared Dutch customs",
      },
      {
        timestamp: "2025-06-14T08:00:00Z",
        location: "Folkestone Terminal",
        status: "customs",
        note: "UK customs review: documentation requested",
      },
    ],
  },
  {
    id: "s4",
    trackingId: "DSP-2024-0604",
    description: "Retail fixtures: flat packed × 12",
    originCity: "Leeds",
    destinationCity: "London",
    status: "delayed",
    weightKg: 780,
    carrierId: "c1",
    routeId: "rt3",
    estimatedDelivery: "2025-06-15",
    events: [
      {
        timestamp: "2025-06-15T06:00:00Z",
        location: "Leeds Depot",
        status: "picked-up",
        note: "Collected: 45 min late departure",
      },
      {
        timestamp: "2025-06-15T07:30:00Z",
        location: "A1(M) Northbound",
        status: "delayed",
        note: "Traffic incident: ETA revised to 12:00",
      },
    ],
  },
  {
    id: "s5",
    trackingId: "DSP-2024-0605",
    description: "Office furniture: ergonomic chairs × 20",
    originCity: "London",
    destinationCity: "London",
    status: "delivered",
    weightKg: 440,
    carrierId: "c1",
    routeId: null,
    estimatedDelivery: "2025-06-15",
    events: [
      {
        timestamp: "2025-06-15T07:00:00Z",
        location: "Stratford Depot",
        status: "picked-up",
        note: "Loaded onto VHC-106",
      },
      {
        timestamp: "2025-06-15T08:45:00Z",
        location: "Tate Modern, SE1",
        status: "delivered",
        note: "Signed for by J. Harrison",
      },
    ],
  },
  {
    id: "s6",
    trackingId: "DSP-2024-0606",
    description: "Food-grade packaging materials × 500",
    originCity: "Bristol",
    destinationCity: "London",
    status: "in-transit",
    weightKg: 1200,
    carrierId: "c3",
    routeId: "rt2",
    estimatedDelivery: "2025-06-15",
    events: [
      {
        timestamp: "2025-06-15T05:00:00Z",
        location: "Bristol Depot",
        status: "picked-up",
        note: "Early start: cold chain active",
      },
      {
        timestamp: "2025-06-15T08:00:00Z",
        location: "M4 Motorway, J12",
        status: "in-transit",
        note: "On schedule",
      },
    ],
  },
  {
    id: "s7",
    trackingId: "DSP-2024-0607",
    description: "Electronic components: high value",
    originCity: "Dublin",
    destinationCity: "London",
    status: "pending",
    weightKg: 55,
    carrierId: "c2",
    routeId: null,
    estimatedDelivery: "2025-06-17",
    events: [
      {
        timestamp: "2025-06-15T06:00:00Z",
        location: "Dublin Airport",
        status: "pending",
        note: "Awaiting air freight slot",
      },
    ],
  },
  {
    id: "s8",
    trackingId: "DSP-2024-0608",
    description: "Construction materials: steel beams",
    originCity: "Sheffield",
    destinationCity: "London",
    status: "delivered",
    weightKg: 3400,
    carrierId: "c1",
    routeId: null,
    estimatedDelivery: "2025-06-14",
    events: [
      {
        timestamp: "2025-06-14T06:00:00Z",
        location: "Sheffield Steel Works",
        status: "picked-up",
        note: "Oversize load permit active",
      },
      {
        timestamp: "2025-06-14T11:30:00Z",
        location: "London Gateway, E16",
        status: "delivered",
        note: "Signed for by site manager",
      },
    ],
  },
];

// ─── Warehouse Items ──────────────────────────────────────────────────────────

export const WAREHOUSE_ITEMS: WarehouseItem[] = [
  {
    id: "wi1",
    sku: "SKU-3001",
    name: "Cardboard Box: Large",
    category: "Packaging",
    quantityOnHand: 4800,
    minStockLevel: 1000,
    maxStockLevel: 8000,
    location: "Bin A-12",
    warehouseZone: "Zone A: Stratford",
    lastUpdated: "2025-06-15T08:00:00Z",
    unitWeightKg: 0.4,
  },
  {
    id: "wi2",
    sku: "SKU-3002",
    name: "Bubble Wrap: 50m Roll",
    category: "Packaging",
    quantityOnHand: 210,
    minStockLevel: 50,
    maxStockLevel: 400,
    location: "Bin B-04",
    warehouseZone: "Zone A: Stratford",
    lastUpdated: "2025-06-15T07:30:00Z",
    unitWeightKg: 1.1,
  },
  {
    id: "wi3",
    sku: "SKU-3021",
    name: "Pallet Wrap: Heavy Duty",
    category: "Packaging",
    quantityOnHand: 18,
    minStockLevel: 40,
    maxStockLevel: 200,
    location: "Bin C-07",
    warehouseZone: "Zone B: Bermondsey",
    lastUpdated: "2025-06-14T16:00:00Z",
    unitWeightKg: 2.4,
  },
  {
    id: "wi4",
    sku: "SKU-3022",
    name: "Cable Ties: Pack of 100",
    category: "Hardware",
    quantityOnHand: 850,
    minStockLevel: 200,
    maxStockLevel: 2000,
    location: "Bin A-33",
    warehouseZone: "Zone A: Stratford",
    lastUpdated: "2025-06-15T08:00:00Z",
    unitWeightKg: 0.1,
  },
  {
    id: "wi5",
    sku: "SKU-3044",
    name: "Hand Pallet Truck",
    category: "Equipment",
    quantityOnHand: 12,
    minStockLevel: 8,
    maxStockLevel: 20,
    location: "Bay D-01",
    warehouseZone: "Zone C: Heathrow",
    lastUpdated: "2025-06-13T10:00:00Z",
    unitWeightKg: 68,
  },
  {
    id: "wi6",
    sku: "SKU-3060",
    name: "Thermal Labels: 10k Roll",
    category: "Packaging",
    quantityOnHand: 9,
    minStockLevel: 20,
    maxStockLevel: 80,
    location: "Bin B-15",
    warehouseZone: "Zone B: Bermondsey",
    lastUpdated: "2025-06-15T09:00:00Z",
    unitWeightKg: 0.8,
  },
  {
    id: "wi7",
    sku: "SKU-3075",
    name: "Polystyrene Inserts: Medium",
    category: "Packaging",
    quantityOnHand: 1600,
    minStockLevel: 500,
    maxStockLevel: 3000,
    location: "Bin A-22",
    warehouseZone: "Zone A: Stratford",
    lastUpdated: "2025-06-15T07:00:00Z",
    unitWeightKg: 0.15,
  },
  {
    id: "wi8",
    sku: "SKU-3090",
    name: "Security Seals: Numbered",
    category: "Security",
    quantityOnHand: 3200,
    minStockLevel: 500,
    maxStockLevel: 5000,
    location: "Bin A-40",
    warehouseZone: "Zone A: Stratford",
    lastUpdated: "2025-06-14T14:00:00Z",
    unitWeightKg: 0.02,
  },
];

// ─── Alerts ───────────────────────────────────────────────────────────────────

export const ALERTS: Alert[] = [
  {
    id: "al1",
    type: "delay",
    severity: "critical",
    message: "VHC-104 is 45 min behind schedule, ETA revised to 12:00",
    entityId: "v4",
    entityType: "vehicle",
    timestamp: "2025-06-15T08:15:00Z",
    acknowledged: false,
  },
  {
    id: "al2",
    type: "low-stock",
    severity: "critical",
    message: "SKU-3021 Pallet Wrap below minimum (18 / min 40)",
    entityId: "wi3",
    entityType: "warehouse-item",
    timestamp: "2025-06-15T07:00:00Z",
    acknowledged: false,
  },
  {
    id: "al3",
    type: "customs-hold",
    severity: "warning",
    message: "DSP-2024-0603 held at Folkestone: documentation pending",
    entityId: "s3",
    entityType: "shipment",
    timestamp: "2025-06-14T08:30:00Z",
    acknowledged: false,
  },
  {
    id: "al4",
    type: "low-stock",
    severity: "warning",
    message: "SKU-3060 Thermal Labels critically low (9 / min 20)",
    entityId: "wi6",
    entityType: "warehouse-item",
    timestamp: "2025-06-15T09:00:00Z",
    acknowledged: false,
  },
  {
    id: "al5",
    type: "maintenance",
    severity: "info",
    message: "VHC-105 scheduled maintenance: estimated back 17:00 today",
    entityId: "v5",
    entityType: "vehicle",
    timestamp: "2025-06-14T17:30:00Z",
    acknowledged: true,
  },
];

// ─── Fleet Summary ────────────────────────────────────────────────────────────

export const FLEET_SUMMARY: FleetSummary = {
  activeVehicles: 4,
  totalVehicles: 6,
  deliveriesToday: 46,
  onTimePercent: 91,
  totalDistanceKmToday: 312,
  activeAlerts: 4,
};

// ─── Fuel Logs ───────────────────────────────────────────────────────────────

export interface FuelLog {
  id: string;
  vehicleId: string;
  driverId: string;
  date: string;
  litres: number;
  costGBP: number;
  station: string;
  odometerAtFill: number;
  kmSinceLast: number;
  efficiency: number;
}

export const FUEL_LOGS: FuelLog[] = [
  { id: "fl1", vehicleId: "v1", driverId: "d1", date: "2025-06-15T07:30:00Z", litres: 65, costGBP: 97.50, station: "East London Fuels", odometerAtFill: 184320, kmSinceLast: 412, efficiency: 6.34 },
  { id: "fl2", vehicleId: "v2", driverId: "d2", date: "2025-06-14T16:00:00Z", litres: 42, costGBP: 63.00, station: "Stratford Services", odometerAtFill: 68540, kmSinceLast: 285, efficiency: 6.79 },
  { id: "fl3", vehicleId: "v4", driverId: "d4", date: "2025-06-15T06:00:00Z", litres: 80, costGBP: 120.00, station: "Bow Valley Fuels", odometerAtFill: 256780, kmSinceLast: 520, efficiency: 6.50 },
  { id: "fl4", vehicleId: "v6", driverId: "d6", date: "2025-06-14T12:00:00Z", litres: 18, costGBP: 27.00, station: "Bermondsey Depot", odometerAtFill: 21340, kmSinceLast: 165, efficiency: 9.17 },
  { id: "fl5", vehicleId: "v1", driverId: "d1", date: "2025-06-13T08:00:00Z", litres: 70, costGBP: 105.00, station: "East London Fuels", odometerAtFill: 183908, kmSinceLast: 450, efficiency: 6.43 },
  { id: "fl6", vehicleId: "v3", driverId: "d3", date: "2025-06-13T14:00:00Z", litres: 38, costGBP: 57.00, station: "Hackney Haulage Fuels", odometerAtFill: 42110, kmSinceLast: 310, efficiency: 8.16 },
];

// ─── Maintenance Records ─────────────────────────────────────────────────────

export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  type: "scheduled" | "unscheduled" | "inspection";
  description: string;
  date: string;
  nextDue: string;
  costGBP: number;
  status: "completed" | "in-progress" | "scheduled";
  mechanic: string;
}

export const MAINTENANCE_RECORDS: MaintenanceRecord[] = [
  { id: "mt1", vehicleId: "v5", type: "scheduled", description: "Full service: oil, filters, brakes", date: "2025-06-15T08:00:00Z", nextDue: "2025-09-15", costGBP: 480, status: "in-progress", mechanic: "FleetCare London" },
  { id: "mt2", vehicleId: "v1", type: "scheduled", description: "Tyre rotation and brake inspection", date: "2025-06-10T09:00:00Z", nextDue: "2025-09-10", costGBP: 220, status: "completed", mechanic: "FleetCare London" },
  { id: "mt3", vehicleId: "v4", type: "unscheduled", description: "Exhaust sensor replacement", date: "2025-06-08T11:00:00Z", nextDue: "", costGBP: 340, status: "completed", mechanic: "Quick Fix Bow" },
  { id: "mt4", vehicleId: "v2", type: "inspection", description: "MOT annual inspection", date: "2025-06-05T07:30:00Z", nextDue: "2026-06-05", costGBP: 54, status: "completed", mechanic: "FleetCare London" },
  { id: "mt5", vehicleId: "v3", type: "scheduled", description: "Oil change and filter replacement", date: "2025-06-20T09:00:00Z", nextDue: "2025-09-20", costGBP: 180, status: "scheduled", mechanic: "FleetCare London" },
  { id: "mt6", vehicleId: "v6", type: "inspection", description: "Daily walk-around check", date: "2025-06-15T07:00:00Z", nextDue: "2025-06-16", costGBP: 0, status: "completed", mechanic: "Jamal Washington (self)" },
];

// ─── Compliance Records ──────────────────────────────────────────────────────

export interface ComplianceRecord {
  id: string;
  vehicleId: string;
  type: "MOT" | "insurance" | "tachograph" | "operator-licence" | "cpc";
  description: string;
  expiryDate: string;
  status: "valid" | "expiring-soon" | "expired";
  documentRef: string;
}

export const COMPLIANCE_RECORDS: ComplianceRecord[] = [
  { id: "cr1", vehicleId: "v1", type: "MOT", description: "Annual MOT certificate", expiryDate: "2026-01-14", status: "valid", documentRef: "MOT-2025-V101" },
  { id: "cr2", vehicleId: "v1", type: "insurance", description: "Comprehensive fleet policy", expiryDate: "2025-12-01", status: "valid", documentRef: "INS-FL-2025-A" },
  { id: "cr3", vehicleId: "v2", type: "MOT", description: "Annual MOT certificate", expiryDate: "2026-06-05", status: "valid", documentRef: "MOT-2025-V102" },
  { id: "cr4", vehicleId: "v3", type: "MOT", description: "Annual MOT certificate", expiryDate: "2025-07-10", status: "expiring-soon", documentRef: "MOT-2024-V103" },
  { id: "cr5", vehicleId: "v4", type: "tachograph", description: "Tachograph calibration", expiryDate: "2025-06-20", status: "expiring-soon", documentRef: "TACHO-V104-2023" },
  { id: "cr6", vehicleId: "v5", type: "insurance", description: "Comprehensive fleet policy", expiryDate: "2025-12-01", status: "valid", documentRef: "INS-FL-2025-A" },
  { id: "cr7", vehicleId: "v6", type: "MOT", description: "Annual MOT certificate", expiryDate: "2025-04-01", status: "expired", documentRef: "MOT-2024-V106" },
  { id: "cr8", vehicleId: "v4", type: "MOT", description: "Annual MOT certificate", expiryDate: "2025-11-20", status: "valid", documentRef: "MOT-2025-V104" },
];

// ─── Delivery Records ────────────────────────────────────────────────────────

export interface Delivery {
  id: string;
  shipmentId: string;
  driverId: string;
  vehicleId: string;
  recipientName: string;
  address: string;
  status: "delivered" | "attempted" | "in-progress" | "scheduled";
  deliveredAt: string | null;
  signedBy: string | null;
  proofType: "signature" | "photo" | "barcode" | null;
  notes: string;
}

export const DELIVERIES: Delivery[] = [
  { id: "del1", shipmentId: "s5", driverId: "d6", vehicleId: "v6", recipientName: "J. Harrison", address: "Tate Modern, SE1", status: "delivered", deliveredAt: "2025-06-15T08:45:00Z", signedBy: "J. Harrison", proofType: "signature", notes: "Left at reception desk" },
  { id: "del2", shipmentId: "s8", driverId: "d1", vehicleId: "v1", recipientName: "Site Manager", address: "London Gateway, E16", status: "delivered", deliveredAt: "2025-06-14T11:30:00Z", signedBy: "T. Williams", proofType: "signature", notes: "Oversize load: crane offload" },
  { id: "del3", shipmentId: "s2", driverId: "d2", vehicleId: "v2", recipientName: "IT Dept", address: "14 Cabot Square, Canary Wharf", status: "in-progress", deliveredAt: null, signedBy: null, proofType: null, notes: "ETA 09:30" },
  { id: "del4", shipmentId: "s1", driverId: "d1", vehicleId: "v1", recipientName: "Warehouse Ops", address: "20 Churchill Place, E14", status: "scheduled", deliveredAt: null, signedBy: null, proofType: null, notes: "Heavy cargo: dock required" },
  { id: "del5", shipmentId: "s6", driverId: "d2", vehicleId: "v2", recipientName: "Fresh Foods Ltd", address: "8 Liverpool Street, EC2M", status: "delivered", deliveredAt: "2025-06-15T08:25:00Z", signedBy: "A. Singh", proofType: "photo", notes: "Cold chain verified on arrival" },
  { id: "del6", shipmentId: "s4", driverId: "d4", vehicleId: "v4", recipientName: "Retail Ops", address: "Slough Trading Estate, SL1", status: "attempted", deliveredAt: null, signedBy: null, proofType: null, notes: "No access: security gate closed. Rescheduled." },
];

// ─── Dispatch Tasks ──────────────────────────────────────────────────────────

export interface DispatchTask {
  id: string;
  shipmentId: string;
  priority: "urgent" | "normal" | "low";
  assignedDriverId: string | null;
  assignedVehicleId: string | null;
  status: "unassigned" | "assigned" | "in-progress" | "completed";
  pickupAddress: string;
  deliveryAddress: string;
  timeWindow: string;
  notes: string;
}

export const DISPATCH_TASKS: DispatchTask[] = [
  { id: "dt1", shipmentId: "s7", priority: "urgent", assignedDriverId: null, assignedVehicleId: null, status: "unassigned", pickupAddress: "Dublin Airport", deliveryAddress: "30 St Mary Axe, EC3A", timeWindow: "09:00-12:00", notes: "High-value electronics: requires signature" },
  { id: "dt2", shipmentId: "s3", priority: "normal", assignedDriverId: null, assignedVehicleId: null, status: "unassigned", pickupAddress: "Folkestone Terminal", deliveryAddress: "Bermondsey Depot, SE1", timeWindow: "14:00-18:00", notes: "Pending customs clearance" },
  { id: "dt3", shipmentId: "s1", priority: "normal", assignedDriverId: "d1", assignedVehicleId: "v1", status: "in-progress", pickupAddress: "Stratford Depot, E15", deliveryAddress: "20 Churchill Place, E14", timeWindow: "09:00-10:30", notes: "Heavy cargo: loading bay required" },
  { id: "dt4", shipmentId: "s2", priority: "normal", assignedDriverId: "d2", assignedVehicleId: "v2", status: "in-progress", pickupAddress: "Stratford Depot, E15", deliveryAddress: "14 Cabot Square, E14", timeWindow: "08:00-10:00", notes: "Server racks: fragile" },
  { id: "dt5", shipmentId: "s6", priority: "low", assignedDriverId: "d2", assignedVehicleId: "v2", status: "assigned", pickupAddress: "Bristol Depot", deliveryAddress: "8 Liverpool Street, EC2M", timeWindow: "10:00-16:00", notes: "Cold chain: maintain 2-8C" },
  { id: "dt6", shipmentId: "s4", priority: "urgent", assignedDriverId: "d4", assignedVehicleId: "v4", status: "in-progress", pickupAddress: "Leeds Depot", deliveryAddress: "Wembley Park Drive, HA9", timeWindow: "08:00-12:00", notes: "Delayed: traffic incident on A1(M)" },
];

// ─── Report Summary Data ─────────────────────────────────────────────────────

export const WEEKLY_METRICS = [
  { day: "Mon", deliveries: 38, onTimePercent: 94, fuelCostGBP: 180, distanceKm: 290 },
  { day: "Tue", deliveries: 42, onTimePercent: 91, fuelCostGBP: 195, distanceKm: 315 },
  { day: "Wed", deliveries: 35, onTimePercent: 88, fuelCostGBP: 165, distanceKm: 268 },
  { day: "Thu", deliveries: 48, onTimePercent: 95, fuelCostGBP: 210, distanceKm: 340 },
  { day: "Fri", deliveries: 46, onTimePercent: 91, fuelCostGBP: 198, distanceKm: 312 },
  { day: "Sat", deliveries: 22, onTimePercent: 96, fuelCostGBP: 95, distanceKm: 155 },
  { day: "Sun", deliveries: 8, onTimePercent: 100, fuelCostGBP: 42, distanceKm: 68 },
] as const;

// ─── Driver Portal Data ──────────────────────────────────────────────────────

export interface HoursOfService {
  driverId: string;
  date: string;
  drivingHours: number;
  onDutyHours: number;
  restHours: number;
  maxDrivingHours: number;
  maxOnDutyHours: number;
  status: "compliant" | "warning" | "violation";
}

export const HOURS_OF_SERVICE: HoursOfService[] = [
  { driverId: "d1", date: "2025-06-15", drivingHours: 6.5, onDutyHours: 9, restHours: 11, maxDrivingHours: 9, maxOnDutyHours: 13, status: "compliant" },
  { driverId: "d2", date: "2025-06-15", drivingHours: 4.2, onDutyHours: 6.5, restHours: 11, maxDrivingHours: 9, maxOnDutyHours: 13, status: "compliant" },
  { driverId: "d4", date: "2025-06-15", drivingHours: 8.1, onDutyHours: 11.5, restHours: 9, maxDrivingHours: 9, maxOnDutyHours: 13, status: "warning" },
  { driverId: "d6", date: "2025-06-15", drivingHours: 5.8, onDutyHours: 7.2, restHours: 11, maxDrivingHours: 9, maxOnDutyHours: 13, status: "compliant" },
  { driverId: "d1", date: "2025-06-14", drivingHours: 8.5, onDutyHours: 12, restHours: 11, maxDrivingHours: 9, maxOnDutyHours: 13, status: "compliant" },
  { driverId: "d2", date: "2025-06-14", drivingHours: 7.0, onDutyHours: 10, restHours: 11, maxDrivingHours: 9, maxOnDutyHours: 13, status: "compliant" },
];

export interface InspectionReport {
  id: string;
  vehicleId: string;
  driverId: string;
  date: string;
  type: "pre-trip" | "post-trip";
  items: Array<{ check: string; pass: boolean; note: string }>;
  overallPass: boolean;
}

export const INSPECTION_REPORTS: InspectionReport[] = [
  {
    id: "ir1", vehicleId: "v1", driverId: "d1", date: "2025-06-15T06:30:00Z", type: "pre-trip", overallPass: true,
    items: [
      { check: "Tyres: tread and pressure", pass: true, note: "" },
      { check: "Lights: all working", pass: true, note: "" },
      { check: "Brakes: functional", pass: true, note: "" },
      { check: "Fluid levels", pass: true, note: "Washer fluid topped up" },
      { check: "Load security", pass: true, note: "" },
    ],
  },
  {
    id: "ir2", vehicleId: "v4", driverId: "d4", date: "2025-06-15T06:00:00Z", type: "pre-trip", overallPass: false,
    items: [
      { check: "Tyres: tread and pressure", pass: true, note: "" },
      { check: "Lights: all working", pass: false, note: "Nearside rear indicator intermittent" },
      { check: "Brakes: functional", pass: true, note: "" },
      { check: "Fluid levels", pass: true, note: "" },
      { check: "Load security", pass: true, note: "" },
    ],
  },
  {
    id: "ir3", vehicleId: "v6", driverId: "d6", date: "2025-06-15T07:00:00Z", type: "pre-trip", overallPass: true,
    items: [
      { check: "Tyres: tread and pressure", pass: true, note: "" },
      { check: "Lights: all working", pass: true, note: "" },
      { check: "Brakes: functional", pass: true, note: "" },
      { check: "Chain and sprocket", pass: true, note: "" },
    ],
  },
];
