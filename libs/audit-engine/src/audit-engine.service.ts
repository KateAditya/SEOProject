import { Injectable, Logger } from '@nestjs/common';

export interface AuditPhase {
  name: 'crawling' | 'capturing' | 'processing' | 'analyzing';
  startedAt?: Date;
  completedAt?: Date;
  progress: number; // 0-100
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
}

export interface AuditMetrics {
  pagesDiscovered: number;
  pagesCrawled: number;
  screenshotsCaptured: number;
  issuesDetected: number;
  criticalIssues: number;
  highIssues: number;
  mediumIssues: number;
  lowIssues: number;
}

export interface AuditState {
  auditId: string;
  status: 'queued' | 'initializing' | 'crawling' | 'capturing' | 'processing' | 'analyzing' | 'completed' | 'failed' | 'cancelled';
  currentPhase: AuditPhase;
  allPhases: Record<string, AuditPhase>;
  overallProgress: number; // 0-100
  metrics: AuditMetrics;
  currentUrl?: string;
  estimatedTimeMs?: number;
  elapsedTimeMs: number;
  lastActivityAt: Date;
  error?: string;
}

export class AuditEventEmitter {
  private listeners: Map<string, Function[]> = new Map();

  on(eventType: string, handler: Function) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }
    this.listeners.get(eventType)!.push(handler);
  }

  emit(eventType: string, data?: any) {
    const handlers = this.listeners.get(eventType) || [];
    for (const handler of handlers) {
      handler(data);
    }
  }

  removeAllListeners() {
    this.listeners.clear();
  }
}

@Injectable()
export class AuditEngineService {
  private readonly logger = new Logger(AuditEngineService.name);
  private audits: Map<string, AuditState> = new Map();
  private emitters: Map<string, AuditEventEmitter> = new Map();

  initializeAudit(auditId: string): AuditState {
    const state: AuditState = {
      auditId,
      status: 'queued',
      currentPhase: {
        name: 'crawling',
        progress: 0,
        status: 'pending',
      },
      allPhases: {
        crawling: { name: 'crawling', progress: 0, status: 'pending' },
        capturing: { name: 'capturing', progress: 0, status: 'pending' },
        processing: { name: 'processing', progress: 0, status: 'pending' },
        analyzing: { name: 'analyzing', progress: 0, status: 'pending' },
      },
      overallProgress: 0,
      metrics: {
        pagesDiscovered: 0,
        pagesCrawled: 0,
        screenshotsCaptured: 0,
        issuesDetected: 0,
        criticalIssues: 0,
        highIssues: 0,
        mediumIssues: 0,
        lowIssues: 0,
      },
      elapsedTimeMs: 0,
      lastActivityAt: new Date(),
    };

    this.audits.set(auditId, state);
    this.emitters.set(auditId, new AuditEventEmitter());

    return state;
  }

  getAuditState(auditId: string): AuditState | undefined {
    return this.audits.get(auditId);
  }

  updatePhaseProgress(auditId: string, phase: AuditPhase['name'], progress: number) {
    const state = this.audits.get(auditId);
    if (!state) return;

    state.allPhases[phase].progress = Math.min(100, Math.max(0, progress));

    // Calculate overall progress (weighted)
    const phaseWeights = { crawling: 0.3, capturing: 0.2, processing: 0.3, analyzing: 0.2 };
    state.overallProgress = Math.round(
      Object.entries(phaseWeights).reduce((sum, [phaseName, weight]) => {
        return sum + state.allPhases[phaseName as AuditPhase['name']].progress * weight;
      }, 0),
    );

    state.lastActivityAt = new Date();
    this.emitEvent(auditId, 'phase-progress', { phase, progress: state.allPhases[phase].progress });
  }

  startPhase(auditId: string, phase: AuditPhase['name']) {
    const state = this.audits.get(auditId);
    if (!state) return;

    state.currentPhase = state.allPhases[phase];
    state.currentPhase.status = 'in-progress';
    state.currentPhase.startedAt = new Date();
    state.currentPhase.progress = 0;
    state.status = phase;

    this.logger.log(`[${auditId}] Started phase: ${phase}`);
    this.emitEvent(auditId, 'phase-started', { phase });
  }

  completePhase(auditId: string, phase: AuditPhase['name']) {
    const state = this.audits.get(auditId);
    if (!state) return;

    state.allPhases[phase].status = 'completed';
    state.allPhases[phase].completedAt = new Date();
    state.allPhases[phase].progress = 100;

    this.logger.log(`[${auditId}] Completed phase: ${phase}`);
    this.emitEvent(auditId, 'phase-completed', { phase });
  }

  updateMetrics(auditId: string, updates: Partial<AuditMetrics>) {
    const state = this.audits.get(auditId);
    if (!state) return;

    state.metrics = { ...state.metrics, ...updates };
    state.lastActivityAt = new Date();

    this.emitEvent(auditId, 'metrics-updated', state.metrics);
  }

  updateCurrentUrl(auditId: string, url: string) {
    const state = this.audits.get(auditId);
    if (!state) return;

    state.currentUrl = url;
    state.lastActivityAt = new Date();

    this.emitEvent(auditId, 'current-url-changed', { url });
  }

  completeAudit(auditId: string) {
    const state = this.audits.get(auditId);
    if (!state) return;

    state.status = 'completed';
    state.allPhases.analyzing.status = 'completed';
    state.allPhases.analyzing.completedAt = new Date();
    state.overallProgress = 100;
    state.lastActivityAt = new Date();

    const emitter = this.emitters.get(auditId);
    if (emitter) {
      this.emitEvent(auditId, 'audit-completed', {
        auditId,
        metrics: state.metrics,
        completedAt: new Date(),
      });
      // Clean up after completion
      setTimeout(() => {
        this.audits.delete(auditId);
        this.emitters.delete(auditId);
      }, 60000); // Keep in memory for 1 minute after completion
    }

    this.logger.log(`[${auditId}] Audit completed`);
  }

  failAudit(auditId: string, error: string) {
    const state = this.audits.get(auditId);
    if (!state) return;

    state.status = 'failed';
    state.error = error;
    state.lastActivityAt = new Date();

    this.emitEvent(auditId, 'audit-failed', { auditId, error });
    this.logger.error(`[${auditId}] Audit failed: ${error}`);
  }

  cancelAudit(auditId: string) {
    const state = this.audits.get(auditId);
    if (!state) return;

    state.status = 'cancelled';
    state.lastActivityAt = new Date();

    this.emitEvent(auditId, 'audit-cancelled', { auditId });
    this.logger.log(`[${auditId}] Audit cancelled`);
  }

  emitEvent(auditId: string, eventType: string, data?: any) {
    const emitter = this.emitters.get(auditId);
    if (!emitter) return;

    const eventData = {
      auditId,
      eventType,
      timestamp: new Date(),
      data,
    };

    emitter.emit(eventType, eventData);
    this.logger.debug(`[${auditId}] Event: ${eventType}`, data);
  }

  onAuditEvent(auditId: string, eventType: string, handler: Function) {
    const emitter = this.emitters.get(auditId);
    if (!emitter) return;

    emitter.on(eventType, handler);
  }

  getAuditProgress(auditId: string) {
    const state = this.audits.get(auditId);
    if (!state) return null;

    return {
      auditId,
      status: state.status,
      overallProgress: state.overallProgress,
      currentPhase: state.currentPhase.name,
      phaseProgress: state.currentPhase.progress,
      metrics: state.metrics,
      currentUrl: state.currentUrl,
      elapsedTimeMs: state.elapsedTimeMs,
      estimatedTimeMs: state.estimatedTimeMs,
      lastActivityAt: state.lastActivityAt,
    };
  }

  getAllAudits() {
    const audits: any[] = [];
    for (const [auditId, state] of this.audits) {
      audits.push({
        auditId,
        status: state.status,
        progress: state.overallProgress,
        currentPhase: state.currentPhase.name,
      });
    }
    return audits;
  }
}
