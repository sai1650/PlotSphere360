export type SystemRole =
  | 'SUPER_ADMIN'
  | 'OWNER'
  | 'CLIENT'
  | 'BUILDER'
  | 'ARCHITECT'
  | 'SITE_ENGINEER'
  | 'SALES_EXEC';

export type PlotStatus = 'AVAILABLE' | 'RESERVED' | 'BOOKED' | 'SOLD';

export type FacingDirection =
  | 'NORTH'
  | 'SOUTH'
  | 'EAST'
  | 'WEST'
  | 'NORTH_EAST'
  | 'NORTH_WEST'
  | 'SOUTH_EAST'
  | 'SOUTH_WEST';

export interface VentureSummary {
  id: string;
  name: string;
  slug: string;
  location: string;
  city: string;
  state: string;
  totalPlots: number;
  availablePlots: number;
  status: 'PLANNING' | 'ACTIVE' | 'COMPLETED';
  masterLayoutUrl?: string;
  description: string;
}

export interface PlotDetail {
  id: string;
  ventureId: string;
  plotNumber: string;
  areaSqYards: number;
  dimensionLength: number;
  dimensionWidth: number;
  facing: FacingDirection;
  roadWidthFt: number;
  pricePerSqYard: number;
  totalPrice: number;
  status: PlotStatus;
  boundaryCoordinates?: { x: number; y: number }[];
  features: string[];
}

export interface StructuredDesignRequirements {
  propertyType: 'DUPLEX' | 'INDEPENDENT' | 'VILLA' | 'MODERN_LUXURY';
  floors: number;
  bedrooms: number;
  bathrooms: number;
  livingRoomHeight: 'STANDARD' | 'DOUBLE_HEIGHT';
  architecturalStyle: string;
  flooringPreference: string;
  colorPalette: {
    walls: string;
    accents: string;
    cabinetry: string;
  };
  features: string[];
  estimatedBudgetUsd?: number;
}

export interface QuotationItemSummary {
  id: string;
  category:
    | 'CIVIL'
    | 'FOUNDATION'
    | 'ELECTRICAL'
    | 'PLUMBING'
    | 'PAINTING'
    | 'FLOORING'
    | 'CEILING'
    | 'KITCHEN'
    | 'FURNITURE'
    | 'LABOR'
    | 'MISC';
  description: string;
  quantity: number;
  unit: string;
  unitRate: number;
  amount: number;
  notes?: string;
}

export interface MilestoneProgress {
  id: string;
  milestoneName: string;
  sequenceOrder: number;
  weightPercentage: number;
  progressPercentage: number;
  status: 'UPCOMING' | 'IN_PROGRESS' | 'VERIFICATION_PENDING' | 'COMPLETED' | 'DELAYED';
  startDate?: string;
  targetCompletionDate?: string;
  actualCompletionDate?: string;
}
