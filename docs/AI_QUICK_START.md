# AI Infrastructure Quick Start Guide

Get started with RankForge's enterprise AI orchestration system in 10 minutes.

## 1. Installation & Setup

### Prerequisites
```bash
Node.js 18+
PostgreSQL 14+
Redis 7+ (for job queue - optional for dev)
```

### Environment Setup
```bash
# Copy and configure environment variables
cp .env.example .env.local

# Set your provider API keys:
export OPENAI_API_KEY="sk-..."
export ANTHROPIC_API_KEY="sk-ant-..."
export DEEPSEEK_API_KEY="sk-..."
```

### Database Migration
```bash
# Navigate to backend
cd apps/backend

# Run migration (creates AI tables)
npx prisma migrate dev --name ai_infrastructure

# Generate Prisma client
npx prisma generate
```

## 2. Basic Job Creation

### Execute a Simple Job
```bash
curl -X POST http://localhost:3000/api/v1/ai/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "type": "text_generation",
    "prompt": "Write a short product description for a coffee maker",
    "temperature": 0.7,
    "maxTokens": 200,
    "priority": "normal"
  }'
```

### Response
```json
{
  "id": "cm123abc...",
  "status": "queued",
  "createdAt": "2024-05-27T10:30:00Z"
}
```

## 3. Check Job Status
```bash
curl http://localhost:3000/api/v1/ai/jobs/cm123abc... \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 4. Stream Results (Real-time)

### Setup Event Stream
```javascript
const jobId = 'cm123abc...';
const eventSource = new EventSource(
  `/api/v1/ai/jobs/${jobId}/stream`
);

eventSource.addEventListener('message', (event) => {
  const data = JSON.parse(event.data);
  
  switch(data.type) {
    case 'token':
      // Accumulate tokens
      document.getElementById('output').textContent += data.data;
      break;
    case 'status':
      console.log(`Status: ${data.data}`);
      break;
    case 'complete':
      eventSource.close();
      break;
    case 'error':
      console.error(data.data);
      break;
  }
});
```

## 5. Advanced Job Configuration

### With Variables
```bash
curl -X POST http://localhost:3000/api/v1/ai/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "type": "analysis",
    "prompt": "Analyze the sentiment of: {{text}}",
    "variables": {
      "text": "This product is amazing! Highly recommended."
    },
    "temperature": 0.3,
    "maxTokens": 500
  }'
```

### High Priority Job
```bash
curl -X POST http://localhost:3000/api/v1/ai/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "type": "text_generation",
    "prompt": "Generate a catchy headline",
    "priority": "high",
    "isStreaming": true
  }'
```

### Cost-Optimized Job
```bash
curl -X POST http://localhost:3000/api/v1/ai/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "type": "custom",
    "prompt": "Summarize this text in 2 sentences: {{text}}",
    "variables": {
      "text": "..."
    },
    "criteria": "cost"
  }'
```

## 6. Create a Workflow

### Simple 2-Step Workflow
```bash
curl -X POST http://localhost:3000/api/v1/ai/workflows \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Content Generation",
    "description": "Generate title and content",
    "steps": [
      {
        "id": "step1",
        "type": "ai_job",
        "name": "Generate Title",
        "config": {
          "type": "text_generation",
          "prompt": "Create a title for {{topic}}",
          "maxTokens": 100
        }
      },
      {
        "id": "step2",
        "type": "ai_job",
        "name": "Generate Content",
        "config": {
          "type": "text_generation",
          "prompt": "Write detailed content about {{topic}}",
          "maxTokens": 1000
        },
        "dependencies": ["step1"]
      }
    ]
  }'
```

### Execute Workflow
```bash
curl -X POST http://localhost:3000/api/v1/ai/workflows/cm123abc.../execute \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "variables": {
      "topic": "Machine Learning"
    }
  }'
```

## 7. Monitor Usage & Costs

### Get Quota Status
```bash
curl http://localhost:3000/api/v1/ai/quota \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Response
```json
{
  "monthlyLimit": 100000,
  "monthlyUsed": 12450,
  "monthlyRemaining": 87550,
  "percentageUsed": 12,
  "daysUntilReset": 5,
  "projectedMonthlyUsage": 50000
}
```

### List Usage by Provider
```bash
curl http://localhost:3000/api/v1/ai/usage \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 8. Error Handling & Retries

### Automatic Retry
```bash
# If a job fails, retry with fallback provider
curl -X POST http://localhost:3000/api/v1/ai/jobs/cm123abc.../retry \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Check Error Details
```bash
curl http://localhost:3000/api/v1/ai/jobs/cm123abc.../errors \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 9. Key Service Classes

### Using AIRouterService
```typescript
import { AIRouterService } from '@rankforge/ai';

export class YourService {
  constructor(private aiRouter: AIRouterService) {}

  async handleRequest() {
    const modelSelection = await this.aiRouter.selectOptimalModel({
      jobType: AIJobType.TEXT_GENERATION,
      estimatedTokens: 1000,
      criteria: SelectionCriteria.BALANCED,
    });

    console.log(`Selected: ${modelSelection.provider}/${modelSelection.model}`);
    console.log(`Estimated cost: $${modelSelection.estimatedCost}`);
    console.log(`Fallback chain:`, modelSelection.fallbackChain);
  }
}
```

### Using AIOrchestrationService
```typescript
import { AIOrchestrationService } from './modules/ai/services';

export class ContentService {
  constructor(private aiOrch: AIOrchestrationService) {}

  async generateContent(prompt: string) {
    const response = await this.aiOrch.executeJob({
      workspaceId: 'workspace-1',
      userId: 'user-1',
      type: AIJobType.TEXT_GENERATION,
      prompt: prompt,
      isStreaming: true,
    });

    return response;
  }
}
```

### Using TokenManagementService
```typescript
import { TokenManagementService } from '@rankforge/token-management';

export class UsageService {
  constructor(private tokenMgmt: TokenManagementService) {}

  async checkAndTrackUsage(workspaceId: string, estimatedTokens: number) {
    // Check quota
    const hasQuota = await this.tokenMgmt.checkQuota(workspaceId, estimatedTokens);
    if (!hasQuota) throw new Error('Quota exceeded');

    // Track usage
    await this.tokenMgmt.trackTokenUsage(
      workspaceId,
      jobId,
      inputTokens,
      outputTokens
    );

    // Get status
    const status = await this.tokenMgmt.getQuotaStatus(workspaceId);
    console.log(`Usage: ${status.monthlyUsed}/${status.monthlyLimit}`);
  }
}
```

## 10. Common Patterns

### Pattern: Batch Processing
```typescript
async batchProcessItems(items: string[], workspaceId: string) {
  const jobs = await Promise.all(
    items.map(item => this.aiOrch.executeJob({
      workspaceId,
      userId: 'user-1',
      type: AIJobType.ANALYSIS,
      prompt: `Analyze: ${item}`,
      priority: AIJobPriority.NORMAL,
    }))
  );

  return jobs.map(job => job.id);
}
```

### Pattern: Cost-Optimized Processing
```typescript
async processWithCostOptimization(prompt: string) {
  const selection = await this.aiRouter.selectOptimalModel({
    jobType: AIJobType.CUSTOM,
    estimatedTokens: 500,
    criteria: SelectionCriteria.COST,
    budgetUSD: 0.01,
  });

  // Will select DeepSeek for best cost-effectiveness
  return this.aiOrch.executeJob({
    workspaceId: 'workspace-1',
    userId: 'user-1',
    type: AIJobType.CUSTOM,
    prompt,
    preferredProvider: selection.provider,
    preferredModel: selection.model,
  });
}
```

### Pattern: High-Quality Processing
```typescript
async processWithQualityFocus(prompt: string) {
  const selection = await this.aiRouter.selectOptimalModel({
    jobType: AIJobType.ANALYSIS,
    criteria: SelectionCriteria.QUALITY,
  });

  // Will select Claude/GPT-4 for best quality
  return this.aiOrch.executeJob({
    workspaceId: 'workspace-1',
    userId: 'user-1',
    type: AIJobType.ANALYSIS,
    prompt,
    preferredProvider: selection.provider,
  });
}
```

## Troubleshooting

### Issue: "Provider not healthy"
**Solution**: Check provider health:
```bash
curl http://localhost:3000/api/v1/ai/providers/health \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Issue: "Quota exceeded"
**Solution**: Check workspace quota status and upgrade plan if needed.

### Issue: "Streaming not working"
**Solution**: Ensure:
- Browser supports EventSource
- CORS is configured properly
- Connection not blocked by proxy

### Issue: "Job stuck in queued"
**Solution**: Check BullMQ dashboard or restart job processor.

## Next Steps

1. Read the full [AI Infrastructure Guide](./AI_INFRASTRUCTURE_GUIDE.md)
2. Check the [Implementation Checklist](./AI_IMPLEMENTATION_CHECKLIST.md)
3. Review [API Documentation](./API.md) (coming soon)
4. Setup monitoring and alerts
5. Configure webhooks for integrations

## Performance Tips

1. **Use streaming for long-running tasks** - Better UX and lower memory
2. **Batch similar requests** - Reduces overhead per request
3. **Cache prompt templates** - Reuse across multiple requests
4. **Monitor costs** - Set quota limits per workspace
5. **Use appropriate criteria** - Match selection strategy to use case

## Support

For issues and questions:
- Check error logs in `AIErrorLog` table
- Review provider health status
- Check token usage patterns
- Enable debug logging: `LOG_LEVEL=debug`
