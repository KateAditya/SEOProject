// ============================================================================
// AI PROVIDER TYPES
// ============================================================================

export enum AIProviderType {
  OPENAI = 'openai',
  ANTHROPIC = 'anthropic',
  DEEPSEEK = 'deepseek',
}

export enum AIModelCapability {
  STREAMING = 'streaming',
  VISION = 'vision',
  FUNCTION_CALLING = 'function_calling',
  JSON_MODE = 'json_mode',
  REASONING = 'reasoning',
}

export interface AIProviderConfig {
  name: AIProviderType;
  displayName: string;
  apiKey: string;
  apiBaseUrl?: string;
  requestsPerMinute?: number;
  tokensPerMinute?: number;
  config?: Record<string, any>;
}

export interface AIModel {
  id: string;
  providerId: string;
  modelId: string;
  displayName: string;
  maxTokens: number;
  contextWindow: number;
  capabilities: AIModelCapability[];
  inputCostPer1kTokens: number;
  outputCostPer1kTokens: number;
  isActive: boolean;
}

// ============================================================================
// AI JOB TYPES
// ============================================================================

export enum AIJobStatus {
  QUEUED = 'queued',
  PROCESSING = 'processing',
  STREAMING = 'streaming',
  COMPLETED = 'completed',
  FAILED = 'failed',
  RETRYING = 'retrying',
  CANCELLED = 'cancelled',
}

export enum AIJobPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum AIJobType {
  TEXT_GENERATION = 'text_generation',
  ANALYSIS = 'analysis',
  OPTIMIZATION = 'optimization',
  REASONING = 'reasoning',
  CUSTOM = 'custom',
}

export interface AIJobRequest {
  workspaceId: string;
  userId: string;
  type: AIJobType;
  prompt: string;
  variables?: Record<string, any>;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
  isStreaming?: boolean;
  priority?: AIJobPriority;
  preferredProvider?: AIProviderType;
  preferredModel?: string;
}

export interface AIJobResponse {
  id: string;
  status: AIJobStatus;
  output?: string;
  inputTokens?: number;
  outputTokens?: number;
  costUSD?: number;
  createdAt: Date;
  completedAt?: Date;
}

// ============================================================================
// AI STREAMING TYPES
// ============================================================================

export enum StreamEventType {
  TOKEN = 'token',
  COMPLETE = 'complete',
  ERROR = 'error',
  STATUS = 'status',
}

export interface StreamEvent {
  type: StreamEventType;
  data?: string;
  metadata?: Record<string, any>;
  timestamp: Date;
}

export interface StreamChunk {
  tokens: string;
  count: number;
  metadata?: Record<string, any>;
}

// ============================================================================
// TOKEN TRACKING TYPES
// ============================================================================

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
}

export interface TokenCost {
  provider: AIProviderType;
  model: string;
  inputTokens: number;
  outputTokens: number;
  costUSD: number;
}

export interface QuotaStatus {
  monthlyLimit: number;
  monthlyUsed: number;
  monthlyRemaining: number;
  dailyLimit?: number;
  dailyUsed?: number;
  dailyRemaining?: number;
  percentageUsed: number;
  projectedMonthlyUsage?: number;
  daysUntilReset?: number;
}

// ============================================================================
// PROMPT TEMPLATE TYPES
// ============================================================================

export enum PromptCategory {
  CONTENT = 'content',
  ANALYSIS = 'analysis',
  OPTIMIZATION = 'optimization',
  CUSTOM = 'custom',
}

export interface PromptVariable {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  required: boolean;
  description?: string;
  defaultValue?: any;
}

export interface PromptTemplate {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  category?: PromptCategory;
  content: string;
  variables?: PromptVariable[];
  preferredProvider?: AIProviderType;
  preferredModel?: string;
  temperature?: number;
  maxTokens?: number;
  isActive: boolean;
  currentVersion: number;
}

export interface RenderPromptInput {
  templateId: string;
  variables: Record<string, any>;
  overrideTemperature?: number;
  overrideMaxTokens?: number;
}

// ============================================================================
// WORKFLOW TYPES
// ============================================================================

export enum WorkflowStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
  ARCHIVED = 'archived',
}

export enum WorkflowExecutionStatus {
  QUEUED = 'queued',
  RUNNING = 'running',
  STREAMING = 'streaming',
  RETRYING = 'retrying',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  PAUSED = 'paused',
}

export interface WorkflowStep {
  id: string;
  type: 'ai_job' | 'condition' | 'loop' | 'parallel';
  name: string;
  description?: string;
  config: Record<string, any>;
  dependencies?: string[]; // IDs of steps that must complete before this
  retryPolicy?: {
    maxRetries: number;
    backoffMultiplier: number;
    initialDelayMs: number;
  };
}

export interface AIWorkflow {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  steps: WorkflowStep[];
  status: WorkflowStatus;
  executionCount: number;
  lastExecutedAt?: Date;
}

export interface WorkflowExecutionInput {
  workflowId: string;
  userId: string;
  variables?: Record<string, any>;
}

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  status: WorkflowExecutionStatus;
  currentStep: number;
  progress: number;
  stepResults: Record<string, any>;
  error?: string;
  errorStep?: number;
  startedAt?: Date;
  completedAt?: Date;
}

// ============================================================================
// ROUTING & SELECTION TYPES
// ============================================================================

export enum SelectionCriteria {
  COST = 'cost',
  LATENCY = 'latency',
  TOKENS = 'tokens',
  QUALITY = 'quality',
  BALANCED = 'balanced',
}

export interface ModelSelectionContext {
  jobType: AIJobType;
  estimatedTokens?: number;
  preferredProvider?: AIProviderType;
  criteria?: SelectionCriteria;
  requireCapabilities?: AIModelCapability[];
  budgetUSD?: number;
}

export interface SelectedModel {
  provider: AIProviderType;
  model: string;
  estimatedCost: number;
  fallbackChain: Array<{
    provider: AIProviderType;
    model: string;
  }>;
  reasoning: string;
}

// ============================================================================
// ERROR & OBSERVABILITY TYPES
// ============================================================================

export enum ErrorSeverity {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  CRITICAL = 'critical',
}

export interface AIError {
  type: string;
  message: string;
  severity: ErrorSeverity;
  provider?: AIProviderType;
  jobId?: string;
  context?: Record<string, any>;
  stackTrace?: string;
  timestamp: Date;
}

export interface ProviderHealth {
  providerId: string;
  isHealthy: boolean;
  responseTimeMs?: number;
  errorRate: number; // 0-100
  uptimePercent: number; // 0-100
  lastCheckAt: Date;
  lastError?: string;
  monthlyBudgetUSD?: number;
  monthlySpentUSD: number;
}

// ============================================================================
// ANALYTICS TYPES
// ============================================================================

export interface UsageMetrics {
  totalJobs: number;
  successfulJobs: number;
  failedJobs: number;
  totalTokens: number;
  totalCostUSD: number;
  averageLatencyMs: number;
  successRate: number; // percentage
}

export interface ProviderMetrics extends UsageMetrics {
  provider: AIProviderType;
  models: Record<string, UsageMetrics>;
}

export interface CostAnalytics {
  period: string;
  totalCost: number;
  byProvider: Record<AIProviderType, number>;
  byModel: Record<string, number>;
  projectedMonthlyTotal?: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}
