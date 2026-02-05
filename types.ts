
export interface PricingPlan {
  name: string;
  price: string;
  minutes: string;
  features: string[];
  recommended?: boolean;
}

export interface ArchitectureNode {
  title: string;
  description: string;
  icon: string;
}

export interface SummaryResult {
  overview: string;
  keyPoints: string[];
  actionItems: string[];
  decisions: string[];
  sentiment: string;
  language: string;
}
