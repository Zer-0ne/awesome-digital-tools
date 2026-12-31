export interface Pricing {
  model: string;
  free_plan?: boolean | null;
  price?: string | null;
  currency?: string | null;
  limitations?: string[];
}

export interface Privacy {
  local_processing?: boolean | null;
  account_required?: boolean | null;
  data_collection?: string | null;
}

export interface Integrations {
  api?: boolean | null;
  api_documentation?: string | null;
  mcp?: boolean | null;
  mcp_endpoint?: string | null;
  cli?: boolean | null;
  webhooks?: boolean | null;
}

export interface Verification {
  status: string;
  last_checked?: string | null;
  sources?: string[];
  checked_by?: string | null;
  notes?: string | null;
}

export interface Tool {
  id: string;
  name: string;
  description: string;
  website: string;
  repository?: string | null;
  documentation?: string | null;
  categories: string[];
  tags?: string[];
  capabilities?: string[];
  use_cases?: string[];
  supported_platforms?: string[];
  pricing: Pricing;
  open_source?: boolean | null;
  license?: string | null;
  self_hosted?: boolean | null;
  no_signup?: boolean | null;
  offline_support?: boolean | null;
  privacy?: Privacy;
  integrations?: Integrations;
  alternatives_to?: string[];
  limitations?: string[];
  verification: Verification;
  submitted_by?: string | null;
  maintainer_affiliation?: boolean | null;
  added_at?: string | null;
  updated_at?: string | null;
  status?: string | null;
}

export interface Category {
  id: string;
  name: string;
  parent: string | null;
  aliases?: string[];
  related?: string[];
  description?: string;
  count?: number;
}

export interface SearchTool {
  id: string;
  name: string;
  description: string;
  categories: string[];
  tags?: string[];
  capabilities?: string[];
  use_cases?: string[];
  alternatives_to?: string[];
  supported_platforms?: string[];
  pricing: { model: string };
  open_source?: boolean | null;
  self_hosted?: boolean | null;
  no_signup?: boolean | null;
  status?: string | null;
  integrations?: Integrations;
  verification: { status: string };
}

export interface SearchIndex {
  generated_at: string;
  count: number;
  tools: SearchTool[];
}

export interface Collection {
  id: string;
  title: string;
  question: string;
  answer: string;
  criteria: { text: string; filter?: Record<string, string> };
  attributes?: string[];
  tool_ids: string[];
  updated?: string;
}

export type Comparison = Collection;

export interface Contributor {
  name: string;
  commits: number;
  first_commit: string;
  last_commit: string;
}

export interface ListingContributor {
  login: string;
  listings: number;
}

export interface ContributorsDoc {
  generated_at: string;
  contributors: Contributor[];
  listing_contributors: ListingContributor[];
  counts: { code_contributors: number; listing_contributors: number; listed_by_community: number };
}
