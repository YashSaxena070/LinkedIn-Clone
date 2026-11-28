/**
 * Matches ConnectionsService Neo4j Person entity
 */
export interface Person {
  id: number;
  userId: number;
  name: string;
}

export interface ConnectionActionLogEntry {
  id: string;
  action: 'request' | 'accept' | 'reject';
  targetUserId: number;
  targetName?: string;
  timestamp: string;
}

