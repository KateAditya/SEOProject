# AI Orchestration Infrastructure - Architecture Diagrams

## System Architecture

```
┌───────────────────────────────────────────────────────────────────────────┐
│                        CLIENT APPLICATIONS                                 │
│  (Web Frontend, Mobile Apps, Internal Tools, Third-party Integrations)    │
└─────────────────────────────────┬───────────────────────────────────────────┘
                                  │
                    ┌─────────────▼─────────────┐
                    │   AUTHENTICATION LAYER    │
                    │  (JWT, Permission Guard)  │
                    └─────────────┬─────────────┘
                                  │
┌───────────────────────────────────▼───────────────────────────────────────┐
│                          API LAYER (REST)                                  │
├───────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌────────────────────┐  ┌──────────────────────────┐  │
│  │ Jobs API     │  │ Workflows API      │  │ Streaming API (SSE)      │  │
│  ├──────────────┤  ├────────────────────┤  ├──────────────────────────┤  │
│  │ POST /jobs   │  │ POST /workflows    │  │ GET /jobs/:id/stream     │  │
│  │ GET /jobs    │  │ GET /workflows     │  │ GET /executions/:id/     │  │
│  │ GET /jobs/:id│  │ POST /execute      │  │     stream               │  │
│  │ POST /retry  │  │ DELETE             │  └──────────────────────────┘  │
│  │ DELETE       │  │ GET /executions    │                               │
│  └──────────────┘  └────────────────────┘                               │
└───────────────────────────────────┬───────────────────────────────────────┘
                                  │
┌───────────────────────────────────▼───────────────────────────────────────┐
│                  ORCHESTRATION LAYER (Services)                            │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  ┌─────────────────────┐         ┌─────────────────────────────┐         │
│  │ AIOrchestration     │         │ AIRouter Service            │         │
│  │ Service             │         ├─────────────────────────────┤         │
│  ├─────────────────────┤         │ • Intelligent Selection     │         │
│  │ • Execute Job       │◄────────┤ • Provider Mapping          │         │
│  │ • Track Status      │         │ • Fallback Chains           │         │
│  │ • Manage Retries    │         │ • Capability Matching       │         │
│  │ • Log Usage         │         │ • Cost Optimization         │         │
│  │ • Handle Errors     │         └─────────────────────────────┘         │
│  └─────────────────────┘                                                 │
│                           │                                              │
│  ┌──────────────────────────────┐  ┌──────────────────────────────┐    │
│  │ TokenManagement Service      │  │ Streaming Service            │    │
│  ├──────────────────────────────┤  ├──────────────────────────────┤    │
│  │ • Check Quota                │  │ • Setup SSE Headers          │    │
│  │ • Track Tokens               │  │ • Send Tokens                │    │
│  │ • Calculate Costs             │  │ • Stream Status Updates       │    │
│  │ • Enforce Limits              │  │ • Error Handling             │    │
│  │ • Estimate Tokens             │  │ • Connection Health          │    │
│  └──────────────────────────────┘  └──────────────────────────────┘    │
└───────────────────────────────────┬───────────────────────────────────────┘
                                  │
┌───────────────────────────────────▼───────────────────────────────────────┐
│           PROVIDER ABSTRACTION LAYER (AI Client Factory)                   │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  ┌─────────────────┐  ┌──────────────────┐  ┌─────────────────────┐    │
│  │  OpenAI Client  │  │ Anthropic Client │  │ DeepSeek Client     │    │
│  ├─────────────────┤  ├──────────────────┤  ├─────────────────────┤    │
│  │ • GPT-4         │  │ • Claude 3 Opus  │  │ • Deepseek Chat     │    │
│  │ • GPT-3.5-Turbo │  │ • Claude 3       │  │                     │    │
│  │ • Health Check  │  │   Sonnet/Haiku   │  │ • Cost Optimized    │    │
│  │ • Streaming     │  │ • Health Check   │  │ • Health Check      │    │
│  │ • Cost Calc     │  │ • Streaming      │  │ • Streaming         │    │
│  └─────────────────┘  │ • Cost Calc      │  │ • Cost Calc         │    │
│                       └──────────────────┘  └─────────────────────┘    │
│                                                                            │
│              ◄──────────── IAIClient Interface ──────────────►           │
└───────────────────────────────────┬───────────────────────────────────────┘
                                  │
┌───────────────────────────────────▼───────────────────────────────────────┐
│                  EXTERNAL AI PROVIDERS (HTTP APIs)                         │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  ┌─────────────────────────┐                                            │
│  │  api.openai.com         │   Anthropic API                Google API   │
│  │  - Chat Completions     │   - Messages                    - Gemini    │
│  │  - Embeddings           │   - Streaming                                │
│  │  - Streaming            │                                              │
│  └─────────────────────────┘                                            │
│        ▲                        ▲                              ▲          │
└────────┼────────────────────────┼──────────────────────────────┼──────────┘
         │                        │                              │
         │ (RESTful API Calls)    │ (JSON Streaming)            │
         │                        │ (Token Counting)             │
```

## Data Flow - Job Execution

```
┌─────────────┐
│ Job Request │
│ (from API)  │
└──────┬──────┘
       │
       ▼
┌──────────────────────┐
│ AIJobs Controller    │
│ - Validate Input     │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────────────────┐
│ AIOrchestration Service          │
│ 1. Call AIRouter.selectModel()   │
└──────┬───────────────────────────┘
       │
       ▼
┌───────────────────────────────────────────┐
│ AIRouter Service                          │
│ ├─ Get Healthy Providers                 │
│ ├─ Get Available Models                  │
│ ├─ Apply Selection Criteria               │
│ │  (Cost/Quality/Latency/Balanced)       │
│ ├─ Build Fallback Chain                  │
│ └─ Return SelectedModel                  │
└──────┬────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────┐
│ Create AIJob Record              │
│ - Provider ID                    │
│ - Model ID                       │
│ - Prompt & Variables             │
│ - Configuration                  │
└──────┬───────────────────────────┘
       │
       ▼
┌──────────────────────────────────┐
│ Queue Job (BullMQ - Future)      │
│ Or Process Synchronously         │
└──────┬───────────────────────────┘
       │
       ▼
┌───────────────────────────────────┐
│ Get AI Client from Factory        │
│ - Create or Reuse                │
│ - Authenticate                    │
└──────┬────────────────────────────┘
       │
       ▼
┌────────────────────────────────────────┐
│ Call Provider Client                   │
│ ├─ generateText() (Non-streaming)     │
│ └─ streamText() (Streaming)            │
└──────┬─────────────────────────────────┘
       │
       ▼
┌────────────────────────────────────────┐
│ Provider API Call                      │
│ - Send Prompt                          │
│ - Receive Tokens                       │
│ - Count Tokens                         │
│ - Calculate Cost                       │
└──────┬─────────────────────────────────┘
       │
       ▼
┌────────────────────────────────────────┐
│ Handle Response                        │
│ ├─ Accumulate Tokens                  │
│ ├─ Log Token Usage                    │
│ ├─ Update AIJob Record                │
│ └─ Store Response                     │
└──────┬─────────────────────────────────┘
       │
       ▼
┌────────────────────────────────────────┐
│ Return to Client                       │
│ - Job ID                               │
│ - Status                               │
│ - Output (if completed)                │
│ - Cost Information                     │
└────────────────────────────────────────┘
```

## Database Schema - Key Relationships

```
┌─────────────────────────────────────────────────────────────┐
│                    WORKSPACE                                 │
├─────────────────────────────────────────────────────────────┤
│ • aiQuotaLimit (1:1)           ◄─┐                          │
│ • aiJobs (1:N)                    │                          │
│ • aiUsage (1:1)                   │                          │
│ • tokenLogs (1:N)                 │                          │
│ • errorLogs (1:N)                 │                          │
│ • promptTemplates (1:N)           │                          │
│ • workflows (1:N)                 │                          │
│ • workflowExecutions (1:N)        │                          │
└─────────────────────────────────────────────────────────────┘
                     │                       │
        ┌────────────▼─────────┐   ┌────────▼─────────────┐
        │     AIQuotaLimit      │   │    AIUsage          │
        ├──────────────────────┤   ├────────────────────┤
        │ • monthlyTokenLimit  │   │ • totalTokensUsed  │
        │ • dailyTokenLimit    │   │ • totalCostUSD     │
        │ • monthlyTokenUsed   │   │ • openaiTokens     │
        │ • dailyTokenUsed     │   │ • anthropicTokens  │
        │ • softLimit          │   │ • deepseekTokens   │
        │ • lastResetAt        │   │ • month (index)    │
        └──────────────────────┘   └────────────────────┘
                                            │
┌─────────────────────────────────────────────────────────────┐
│                         AIJob                                │
├─────────────────────────────────────────────────────────────┤
│ • providerId ──────────┐                                    │
│ • modelId ─────────────┼──► AIProvider                     │
│ • workspaceId (FK)     │      • name (openai/anthropic...)│
│ • userId (FK)          │      • apiKey                     │
│ • type (enum)          │      • isHealthy                  │
│ • status (enum)        │      • config                     │
│ • prompt               │                                    │
│ • variables            │      ┌──────────────────────────┐ │
│ • temperature          │      │ AIProviderHealth (1:1)   │ │
│ • maxTokens            │      ├──────────────────────────┤ │
│ • output (Text)        │      │ • isHealthy              │ │
│ • inputTokens          │      │ • responseTimeMs         │ │
│ • outputTokens         │      │ • errorRate              │ │
│ • costUSD              │      │ • uptimePercent          │ │
│ • status               │      │ • monthlyBudgetUSD       │ │
│ • retryCount           │      │ • monthlySpentUSD        │ │
│ • errorMessage         │      └──────────────────────────┘ │
│ • createdAt / updatedAt│                                    │
└─────────────────────────────────────────────────────────────┘
        │                   │                │
        ▼                   ▼                ▼
┌────────────────┐ ┌──────────────┐ ┌─────────────────┐
│ AIJobExecution │ │ AIResponse   │ │ TokenUsageLog   │
├────────────────┤ ├──────────────┤ ├─────────────────┤
│ • executionNum │ │ • content    │ │ • inputTokens   │
│ • startedAt    │ │ • contentType│ │ • outputTokens  │
│ • completedAt  │ │ • metadata   │ │ • costUSD       │
│ • durationMs   │ └──────────────┘ │ • provider      │
│ • status       │                  │ • model         │
│ • errorMessage │                  │ • loggedAt      │
└────────────────┘                  └─────────────────┘
        │                                   │
        ▼                                   ▼
┌────────────────┐                 ┌─────────────────┐
│ AIErrorLog     │                 │ PromptExecution │
├────────────────┤                 ├─────────────────┤
│ • errorType    │                 │ • renderedProm  │
│ • errorMessage │                 │ • modelUsed     │
│ • stackTrace   │                 │ • response      │
│ • severity     │                 │ • tokensUsed    │
│ • context      │                 │ • costUSD       │
└────────────────┘                 └─────────────────┘
                                          │
                                          ▼
                                 ┌──────────────────┐
                                 │ PromptTemplate   │
                                 ├──────────────────┤
                                 │ • name           │
                                 │ • content        │
                                 │ • variables      │
                                 │ • category       │
                                 │ • preferredMdl   │
                                 │ • isActive       │
                                 └──────────────────┘
                                          │
                                          ▼
                                 ┌──────────────────┐
                                 │ PromptVersion    │
                                 ├──────────────────┤
                                 │ • version        │
                                 │ • content        │
                                 │ • changeLog      │
                                 │ • createdBy      │
                                 └──────────────────┘
```

## Workflow Execution Flow

```
┌─────────────────────┐
│ Create Workflow     │
│ - Define Steps      │
│ - Set Dependencies  │
└──────┬──────────────┘
       │
       ▼
┌──────────────────────────┐
│ Store Workflow           │
│ (AIWorkflow record)      │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│ Execute Workflow         │
│ (Pass Variables)         │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│ Create WorkflowExecution             │
│ - Status: QUEUED                     │
│ - CurrentStep: 0                     │
│ - Progress: 0%                       │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│ Process Step 1                       │
│ ├─ Check Dependencies Met            │
│ ├─ Render Step Config                │
│ ├─ Execute AI Job (if type ai_job)   │
│ ├─ Store Step Result                 │
│ └─ Update Progress                   │
└──────┬───────────────────────────────┘
       │
       ▼
    Is next step
    dependent on
    previous?
       │
    ┌──┴──┐
    │     │
   YES   NO
    │     │
    │     ▼
    │  ┌──────────────────┐
    │  │ Execute in       │
    │  │ Parallel (FUTURE)│
    │  └──────────────────┘
    │     │
    └─────┤
          │
          ▼
     More steps?
          │
       ┌──┴──┐
       │     │
      YES   NO
       │     │
       │     ▼
       │  ┌──────────────────┐
       │  │ Complete         │
       │  │ Execution        │
       │  │ Status: COMPLETE │
       │  └──────────────────┘
       │
       └────┐
            ▼
   ┌──────────────────┐
   │ Return Results   │
   │ - All Outputs    │
   │ - Timing Info    │
   │ - Total Cost     │
   └──────────────────┘
```

## Provider Selection Decision Tree

```
                    ┌─ Job Request ─┐
                    │ (with criteria)│
                    └────────┬───────┘
                             │
                    ┌────────▼─────────┐
                    │ Job Type → Match │
                    │ Preferred        │
                    │ Provider         │
                    └────────┬─────────┘
                             │
            ┌────────────────┼────────────────┐
            │                │                │
            ▼                ▼                ▼
      TEXT_GEN        ANALYSIS          CUSTOM
      OPTIMIZATION    REASONING
      │               │                  │
      ▼               ▼                  ▼
    OpenAI         Anthropic          DeepSeek
    (GPT-4)        (Claude)           (Cost)
            │
            ▼
  ┌──────────────────────┐
  │ Apply Selection      │
  │ Criteria             │
  └──────┬───────────────┘
         │
    ┌────┼────┬────────┬──────────┬──────────┐
    │    │    │        │          │          │
    ▼    ▼    ▼        ▼          ▼          ▼
  COST LATENCY QUALITY TOKENS BALANCED CUSTOM
    │    │    │        │          │
    │    │    │        │          └─ Use primary
    │    │    │        │             + others
    │    │    │        │
    │    │    │        └─ Best token efficiency
    │    │    │           DeepSeek
    │    │    │
    │    │    └─ Highest quality
    │    │       GPT-4 > Claude > DeepSeek
    │    │
    │    └─ Fastest response
    │       DeepSeek > OpenAI > Anthropic
    │
    └─ Cheapest cost
       DeepSeek > Anthropic > OpenAI
         │
         ▼
    ┌─────────────────┐
    │ Build Fallback  │
    │ Chain (Primary →│
    │ Alternates)     │
    └────────┬────────┘
             │
             ▼
    ┌─────────────────┐
    │ Return Selection│
    │ - Provider      │
    │ - Model         │
    │ - Cost Estimate │
    │ - Fallback Chain│
    │ - Reasoning     │
    └─────────────────┘
```

## Error Handling & Recovery

```
┌──────────────────┐
│ Job Execution    │
└────────┬─────────┘
         │
         ▼
    Does it
    succeed?
         │
    ┌────┴────┐
    │          │
   YES        NO
    │          │
    ▼          ▼
 SUCCESS   ┌────────────────┐
           │ Error Occurred │
           └────────┬───────┘
                    │
                    ▼
           ┌────────────────────┐
           │ Log AIErrorLog     │
           │ - Type             │
           │ - Message          │
           │ - Context          │
           │ - Severity         │
           └────────┬───────────┘
                    │
                    ▼
           ┌──────────────────────┐
           │ Check Retry Count    │
           │ vs Max Retries       │
           └────────┬─────────────┘
                    │
            ┌───────┴────────┐
            │                │
       Retries         Max Retries
       Available       Exceeded
            │                │
            ▼                ▼
     ┌──────────────┐  ┌──────────────┐
     │ Use Fallback │  │ Mark Failed  │
     │ Provider from│  │ - Status:    │
     │ Chain        │  │   FAILED     │
     │              │  │ - Error:     │
     │ Increment    │  │   Saved      │
     │ Retry Count  │  │ - Notify     │
     │              │  │   User       │
     │ Status:      │  └──────────────┘
     │ RETRYING     │
     └──────┬───────┘
            │
            ▼
    ┌───────────────┐
    │ Execute with  │
    │ Fallback      │
    │ Provider      │
    └───────────────┘
```

## Real-Time Streaming Architecture

```
┌────────────────┐
│ Client Request │
│ GET /stream    │
└────────┬───────┘
         │
         ▼
┌──────────────────────────────────────┐
│ AIStreamingController                │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ setupSSEStream(response)             │
│ ├─ Content-Type: text/event-stream   │
│ ├─ Cache-Control: no-cache           │
│ ├─ Connection: keep-alive            │
│ └─ CORS headers                      │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Get AI Job                           │
│ Status check                         │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Listen for Tokens                    │
│ (from provider stream or queue)      │
└────────┬─────────────────────────────┘
         │
         ▼
    Token arrives
         │
         ▼
┌──────────────────────────────────────┐
│ sendToken(response, token)           │
│ ├─ Accumulate to buffer              │
│ ├─ Send via SSE                      │
│ │  data: {type: "token", data: "..."} │
│ └─ Increment counter                 │
└────────┬─────────────────────────────┘
         │
         ▼
    More tokens?
         │
    ┌────┴────┐
    │          │
   YES        NO
    │          │
    │          ▼
    │    ┌─────────────────────┐
    │    │ completeStream()    │
    │    ├─ Log Token Usage    │
    │    ├─ Log Final Output   │
    │    ├─ Update Job Record  │
    │    ├─ Send COMPLETE      │
    │    │  event              │
    │    ├─ Send [DONE]        │
    │    └─ res.end()          │
    │    └─────────────────────┘
    │
    └────┐
         ▼
┌──────────────────────┐
│ Client Receives      │
│ All Tokens/Events    │
│ close() EventSource  │
└──────────────────────┘
```

---

These diagrams provide visual representations of the system architecture, data flows, decision processes, and key interactions in the AI orchestration infrastructure.
