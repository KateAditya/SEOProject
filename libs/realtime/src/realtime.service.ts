import { Injectable, Logger } from '@nestjs/common';

export interface RealtimeSubscription {
  id: string;
  auditId: string;
  userId: string;
  connectionId: string;
  eventTypes: string[];
  createdAt: Date;
}

export interface RealtimeEvent {
  eventId: string;
  auditId: string;
  eventType: string;
  timestamp: Date;
  data: any;
}

@Injectable()
export class RealtimeService {
  private readonly logger = new Logger(RealtimeService.name);
  private subscriptions: Map<string, RealtimeSubscription> = new Map();
  private connections: Map<string, Set<string>> = new Map(); // connectionId -> subscriptionIds
  private listeners: Map<string, Function[]> = new Map(); // auditId_eventType -> listeners

  subscribe(
    auditId: string,
    userId: string,
    connectionId: string,
    eventTypes: string[] = ['*'],
  ): RealtimeSubscription {
    const subscriptionId = `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const subscription: RealtimeSubscription = {
      id: subscriptionId,
      auditId,
      userId,
      connectionId,
      eventTypes,
      createdAt: new Date(),
    };

    this.subscriptions.set(subscriptionId, subscription);

    // Track connection subscriptions
    if (!this.connections.has(connectionId)) {
      this.connections.set(connectionId, new Set());
    }
    this.connections.get(connectionId)!.add(subscriptionId);

    this.logger.log(`[${auditId}] Subscription created: ${subscriptionId}`);
    return subscription;
  }

  unsubscribe(subscriptionId: string) {
    const subscription = this.subscriptions.get(subscriptionId);
    if (!subscription) return;

    this.subscriptions.delete(subscriptionId);

    const connSubs = this.connections.get(subscription.connectionId);
    if (connSubs) {
      connSubs.delete(subscriptionId);
      if (connSubs.size === 0) {
        this.connections.delete(subscription.connectionId);
      }
    }

    this.logger.log(`[${subscription.auditId}] Subscription removed: ${subscriptionId}`);
  }

  unsubscribeConnection(connectionId: string) {
    const subscriptionIds = this.connections.get(connectionId) || new Set();
    for (const subId of subscriptionIds) {
      this.subscriptions.delete(subId);
    }
    this.connections.delete(connectionId);

    this.logger.log(`Connection disconnected: ${connectionId}`);
  }

  broadcastEvent(auditId: string, eventType: string, data: any) {
    const event: RealtimeEvent = {
      eventId: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      auditId,
      eventType,
      timestamp: new Date(),
      data,
    };

    // Call listeners
    const listenerKey = `${auditId}_${eventType}`;
    const listeners = this.listeners.get(listenerKey) || [];
    for (const listener of listeners) {
      try {
        listener(event);
      } catch (error) {
        this.logger.error(`Listener error for ${listenerKey}:`, error);
      }
    }

    // Find all subscriptions interested in this event
    const interestedSubs: RealtimeSubscription[] = [];
    for (const subscription of this.subscriptions.values()) {
      if (
        subscription.auditId === auditId &&
        (subscription.eventTypes.includes('*') || subscription.eventTypes.includes(eventType))
      ) {
        interestedSubs.push(subscription);
      }
    }

    this.logger.debug(`[${auditId}] Broadcasting ${eventType} to ${interestedSubs.length} subscribers`);

    return interestedSubs;
  }

  on(auditId: string, eventType: string, handler: Function) {
    const key = `${auditId}_${eventType}`;
    if (!this.listeners.has(key)) {
      this.listeners.set(key, []);
    }
    this.listeners.get(key)!.push(handler);
  }

  off(auditId: string, eventType: string, handler: Function) {
    const key = `${auditId}_${eventType}`;
    const handlers = this.listeners.get(key) || [];
    const index = handlers.indexOf(handler);
    if (index > -1) {
      handlers.splice(index, 1);
    }
  }

  getSubscription(subscriptionId: string): RealtimeSubscription | undefined {
    return this.subscriptions.get(subscriptionId);
  }

  getAuditSubscriptions(auditId: string): RealtimeSubscription[] {
    const result: RealtimeSubscription[] = [];
    for (const subscription of this.subscriptions.values()) {
      if (subscription.auditId === auditId) {
        result.push(subscription);
      }
    }
    return result;
  }

  getConnectionSubscriptions(connectionId: string): RealtimeSubscription[] {
    const subIds = this.connections.get(connectionId) || new Set();
    const result: RealtimeSubscription[] = [];
    for (const subId of subIds) {
      const sub = this.subscriptions.get(subId);
      if (sub) {
        result.push(sub);
      }
    }
    return result;
  }

  getStats() {
    return {
      totalSubscriptions: this.subscriptions.size,
      totalConnections: this.connections.size,
      subscribedAudits: new Set(
        Array.from(this.subscriptions.values()).map((s) => s.auditId),
      ).size,
    };
  }
}
