export type ViewId = 'home' | 'catalogue' | 'support' | 'complaints' | 'admin';

export type ProductCategory =
  | 'Outerwear'
  | 'Knitwear'
  | 'Tops & Shirts'
  | 'Trousers & Denim'
  | 'Dresses'
  | 'Accessories';

export interface Product {
  id: string;
  sku: string;
  name: string;
  price: number;
  category: ProductCategory;
  color: string;
  material: string;
  description: string;
  fitNotes: string;
  careInstructions: string;
  sizes: string[];
  inStock: boolean;
  highlightTag?: string;
  image: string;
}

export type ComplaintCategory =
  | 'Delivery Delay'
  | 'Sizing & Fit'
  | 'Damaged / Defective Item'
  | 'Wrong Item Received'
  | 'Return & Refund'
  | 'Other';

export type ComplaintStatus = 'Open' | 'In Review' | 'Resolved';

export type ComplaintPriority = 'Low' | 'Medium' | 'High';

export interface Complaint {
  id: string;
  customerName: string;
  customerEmail: string;
  orderNumber: string;
  productName: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  description: string;
  status: ComplaintStatus;
  createdAt: string;
}

export type QueryTopic =
  | 'Product Info'
  | 'Sizing & Fit'
  | 'Delivery'
  | 'Returns & Exchanges'
  | 'Order & General';

export interface SupportQueryRecord {
  id: string;
  question: string;
  topic: QueryTopic;
  timestamp: string;
  answeredBy: 'Gemini Assistant';
  productContext?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  topic?: QueryTopic;
  isError?: boolean;
}

export interface BagItem {
  product: Product;
  size: string;
  quantity: number;
}

export interface DashboardPayload {
  summary: {
    totalQueries: number;
    totalComplaints: number;
    openComplaints: number;
    inReviewComplaints: number;
    resolvedComplaints: number;
    resolutionRate: number;
  };
  categoryBreakdown: Array<{
    category: ComplaintCategory;
    count: number;
    percentage: number;
  }>;
  queryTopicBreakdown: Array<{
    topic: QueryTopic;
    count: number;
    percentage: number;
  }>;
  complaints: Complaint[];
  recentQueries: SupportQueryRecord[];
}
