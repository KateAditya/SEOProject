# Enterprise AI Orchestration Infrastructure

This document outlines the complete AI infrastructure built for RankForge, designed to support enterprise-grade AI features with advanced orchestration, multi-provider support, and comprehensive monitoring.

## Architecture Overview

The infrastructure is organized into distinct layers:

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT APPLICATIONS                      │
├─────────────────────────────────────────────────────────────┤
│                    API LAYER (Controllers)                   │
│  - AIJobsController      - AIWorkflowsController            │
│  - AIStreamingController - PromptController                 │
├─────────────────────────────────────────────────────────────┤
│              ORCHESTRATION LAYER (Services)                  │
│  - AIOrchestrationService - Workflow Engine                 │
│  - AIRouterService        - State Management                │
├─────────────────────────────────────────────────────────────┤
│           PROVIDER ABSTRACTION LAYER (Clients)               │
│  - OpenAIClient - AnthropicClient - DeepSeekClient         │
│  - AIClientFactory (Pattern Matching & Caching)            │
├─────────────────────────────────────────────────────────────┤
│           SUPPORTING SERVICES (Libraries)                    │
│  - TokenManagement - Streaming - Prompt Templates          │
│  - AnalyticsService - ErrorHandling                         │
├─────────────────────────────────────────────────────────────┤
│              DATA LAYER (Prisma Models)                      │
│  - AIJob, AIJobExecution, AIResponse                        │
│  - AIWorkflow, WorkflowExecution                            │
│  - TokenUsageLog, AIErrorLog                                │
└─────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. Database Schema (Prisma Models)

**Provider Management:**
- `AIProvider`: Master record for each AI provider
- `AIProviderHealth`: Real-time health and performance metrics
- `AIModel`: Available models with capabilities and pricing

**Job Management:**
- `AIJob`: Main job record with status tracking
- `AIJobExecution`: Individual execution attempts for retry logic
- `AIResponse`: Structured responses from providers

**Usage Tracking:**
- `TokenUsageLog`: Every token transaction logged
- `AIUsage`: Monthly aggregated usage and costs
- `AIQuotaLimit`: Workspace quotas and plan limits
- `AIErrorLog`: Comprehensive error tracking

**Workflow Management:**
- `AIWorkflow`: Workflow definitions
- `WorkflowExecution`: Individual execution instances

**Prompt Management:**
- `PromptTemplate`: Reusable prompt templates
- `PromptVersion`: Version history for templates
- `PromptExecution`: Execution history linked to jobs

### 2. Type Definitions (`@rankforge/ai`)

Core types exported from the shared AI library:

```typescript
// Enums
- AIProviderType (OPENAI, ANTHROPIC, DEEPSEEK)
- AIJobStatus (QUEUED, PROCESSING, STREAMING, COMPLETED, FAILED, etc.)
- AIJobPriority (LOW, NORMAL, HIGH, URGENT)
- WorkflowExecutionStatus
- SelectionCriteria (COST, LATENCY, TOKENS, QUALITY, BALANCED)

// Interfaces
- AIJobRequest: Input for creating AI jobs
- AIJobResponse: Standardized job response
- QuotaStatus: Usage tracking
- PromptTemplate: Template structure
- SelectedModel: Router decision output
- ProviderHealth: Provider status metrics
```

### 3. AI Provider Abstraction Layer

**IAIClient Interface:**
```typescript
interface IAIClient {
  healthCheck(): Promise<boolean>;
  generateText(request: AIJobRequest): Promise<AIJobResponse>;
  streamText(request, onToken, onComplete, onError): Promise<void>;
  estimateTokens(prompt: string): Promise<number>;
  calculateCost(inputTokens, outputTokens): Promise<number>;
  getAvailableModels(): Promise<string[]>;
  getModelCapabilities(modelId: string): Promise<Record<string, boolean>>;
}
```

**Implementations:**
- `OpenAIClient`: GPT-4, GPT-3.5-Turbo support
- `AnthropicClient`: Claude 3 family (Opus, Sonnet, Haiku)
- `DeepSeekClient`: Cost-optimized alternative

**AIClientFactory:**
- Singleton pattern for client management
- Caching mechanism to reuse clients
- Provider validation

### 4. AI Router Service

Intelligent model selection engine with multiple strategies:

**Selection Criteria:**
- `COST`: Minimizes token costs
- `LATENCY`: Minimizes response time
- `TOKENS`: Optimizes token efficiency
- `QUALITY`: Uses highest-quality models
- `BALANCED`: Balances cost/quality/latency

**Algorithm:**
1. Get healthy providers
2. Map job type to preferred provider
3. Check resource constraints
4. Apply selection criteria
5. Build fallback chain

**Job Type Preferences:**
```
TEXT_GENERATION → OpenAI (best semantic quality)
ANALYSIS → Anthropic (strong reasoning)
REASONING → Anthropic (extended thinking)
OPTIMIZATION → OpenAI (semantic optimization)
CUSTOM → DeepSeek (cost-effective)
```

### 5. AI Orchestration Service

Main orchestration engine:

```typescript
executeJob(request): Promise<AIJobResponse>
  ├─ Select model via AIRouter
  ├─ Create job record
  ├─ Queue for processing
  └─ Return job ID

getJobStatus(jobId): Promise<AIJobResponse>
listJobs(workspaceId, filters)
retryJob(jobId)
cancelJob(jobId)
logTokenUsage(workspaceId, jobId, provider, model, tokens, cost)
logAIError(workspaceId, jobId, errorType, message, severity)
```

### 6. Streaming Service

Server-Sent Events (SSE) based streaming:

```typescript
setupSSEStream(res, jobId)           // Configure SSE headers
sendToken(res, token, jobId)          // Stream token
sendStatus(res, status, metadata)     // Progress update
sendError(res, error)                 // Error notification
completeStream(res)                   // End stream
isStreamHealthy(res): boolean          // Check connection
```

### 7. Token Management Service

Quota and usage tracking:

```typescript
checkQuota(workspaceId, estimatedTokens): Promise<boolean>
getQuotaStatus(workspaceId): Promise<QuotaStatus>
trackTokenUsage(workspaceId, jobId, inputTokens, outputTokens)
calculateCost(provider, inputTokens, outputTokens): number
estimateTokens(text): number
```

## API Endpoints

### AI Jobs

```
POST   /api/v1/ai/jobs                    # Create job
GET    /api/v1/ai/jobs                    # List jobs
GET    /api/v1/ai/jobs/:jobId             # Get job status
GET    /api/v1/ai/jobs/:jobId/output      # Get output
POST   /api/v1/ai/jobs/:jobId/retry       # Retry failed job
DELETE /api/v1/ai/jobs/:jobId             # Cancel job
GET    /api/v1/ai/jobs/:jobId/stream      # Stream output (SSE)
```

### Workflows

```
POST   /api/v1/ai/workflows                                    # Create
GET    /api/v1/ai/workflows                                    # List
GET    /api/v1/ai/workflows/:workflowId                        # Get
PUT    /api/v1/ai/workflows/:workflowId                        # Update
DELETE /api/v1/ai/workflows/:workflowId                        # Delete
POST   /api/v1/ai/workflows/:workflowId/execute                # Execute
GET    /api/v1/ai/workflows/:workflowId/executions/:execId     # Get status
POST   /api/v1/ai/workflows/:workflowId/executions/:execId/pause
POST   /api/v1/ai/workflows/:workflowId/executions/:execId/resume
POST   /api/v1/ai/workflows/:workflowId/executions/:execId/cancel
GET    /api/v1/ai/workflows/:executionId/stream               # Stream progress
```

## Data Flow

### Job Execution Flow

```
1. Client submits AIJobRequest
   ↓
2. AIJobsController validates request
   ↓
3. AIOrchestrationService.executeJob()
   ↓
4. AIRouterService.selectOptimalModel()
   ├─ Query healthy providers
   ├─ Get available models
   ├─ Apply selection criteria
   └─ Return SelectedModel
   ↓
5. Create AIJob record in database
   ├─ Provider ID
   ├─ Model ID
   ├─ Prompt & variables
   └─ Configuration
   ↓
6. Queue job to BullMQ (production)
   ↓
7. Worker processes:
   ├─ Get AIClient from factory
   ├─ Call generateText() or streamText()
   ├─ Handle token counting
   ├─ Calculate costs
   └─ Update job record
   ↓
8. Client polls or streams results
```

### Streaming Flow

```
1. Client initiates streaming request
   ↓
2. StreamingController.streamJobOutput()
   ↓
3. SetupSSEStream() configures headers
   ↓
4. AI Provider streams tokens
   ↓
5. For each token:
   ├─ sendToken(token)
   ├─ Accumulate to buffer
   └─ Send via SSE
   ↓
6. On completion:
   ├─ Log token usage
   ├─ Update job record
   ├─ sendStatus(completed)
   └─ completeStream()
```

## Usage Examples

### Create and Execute a Job

```bash
curl -X POST http://localhost:3000/api/v1/ai/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "type": "text_generation",
    "prompt": "Write a product description for {{product_name}}",
    "variables": {
      "product_name": "AI Assistant"
    },
    "temperature": 0.7,
    "maxTokens": 500,
    "priority": "high",
    "isStreaming": false
  }'
```

### Stream Job Output

```javascript
const eventSource = new EventSource(
  `/api/v1/ai/jobs/${jobId}/stream`
);

eventSource.addEventListener('message', (event) => {
  const data = JSON.parse(event.data);
  
  if (data.type === 'token') {
    console.log(data.data);
  } else if (data.type === 'status') {
    console.log(`Status: ${data.data}`);
  } else if (data.type === 'complete') {
    eventSource.close();
  }
});
```

### Create a Workflow

```bash
curl -X POST http://localhost:3000/api/v1/ai/workflows \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Content Generation Pipeline",
    "description": "Multi-step content generation",
    "steps": [
      {
        "id": "step1",
        "type": "ai_job",
        "name": "Generate Outline",
        "config": {
          "prompt": "Create an outline for {{topic}}",
          "type": "text_generation"
        }
      },
      {
        "id": "step2",
        "type": "ai_job",
        "name": "Expand Sections",
        "config": {
          "prompt": "Expand on {{section}}",
          "type": "text_generation"
        },
        "dependencies": ["step1"]
      }
    ]
  }'
```

## Monitoring & Observability

### Token Tracking
- Every request logged to `TokenUsageLog`
- Monthly aggregation in `AIUsage`
- Cost calculation per provider
- Quota enforcement before execution

### Error Handling
- Structured error logging to `AIErrorLog`
- Severity levels: info, warning, error, critical
- Provider-specific error handling
- Automatic retry with exponential backoff

### Health Monitoring
- Provider health checks in `AIProviderHealth`
- Response time tracking
- Error rate calculation
- Budget monitoring per provider

### Analytics
- Job success/failure rates
- Token usage by provider and model
- Cost analysis and projections
- Workflow execution patterns

## Security Considerations

1. **API Key Management**
   - Keys stored encrypted in database
   - Never logged or exposed
   - Rotated regularly

2. **Rate Limiting**
   - Per-provider rate limits enforced
   - Per-user request throttling
   - Quota-based access control

3. **Permission System**
   - Fine-grained permissions for AI operations
   - Workspace-scoped access
   - Audit logging of all operations

4. **Input Validation**
   - Prompt injection prevention
   - Token limit enforcement
   - Variable binding validation

## Performance Optimization

1. **Caching**
   - Client pooling via AIClientFactory
   - Provider health caching
   - Model capability caching

2. **Streaming**
   - Token-by-token delivery for better UX
   - Reduces memory footprint
   - Enables real-time updates

3. **Database**
   - Indexed frequently-queried fields
   - Composite indexes for filters
   - Partitioning by workspace

4. **Concurrency**
   - Non-blocking I/O throughout
   - Connection pooling for external APIs
   - Async job processing

## Future Enhancements

1. **Advanced Features**
   - Function calling orchestration
   - Vision capability routing
   - Caching for repeated prompts
   - Cost optimization engines

2. **Scaling**
   - Distributed worker system
   - Load balancing across providers
   - Horizontal scaling for workflows

3. **Integration**
   - Webhook support for job completion
   - Slack/Teams notifications
   - Analytics dashboard

4. **Intelligence**
   - ML-based model selection
   - Cost prediction
   - Performance profiling
   - Quality scoring

## Deployment

### Prerequisites
- PostgreSQL database
- Node.js 18+
- Redis (for job queue)
- Environment variables for provider API keys

### Environment Variables
```
DATABASE_URL=postgresql://...
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
DEEPSEEK_API_KEY=sk-...
```

### Database Migration
```bash
npx prisma migrate dev --name add_ai_infrastructure
npx prisma generate
```

### Running Services
```bash
# Development
npm run dev

# Production
npm run build
npm run start
```

## Support & Troubleshooting

For issues and feature requests, refer to the implementation details in:
- `libs/ai/src/types/index.ts` - Type definitions
- `libs/providers/src/` - Client implementations
- `apps/backend/src/modules/ai/` - Services and controllers
