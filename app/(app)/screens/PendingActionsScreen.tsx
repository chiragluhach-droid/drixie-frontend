import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { PendingAction } from '@/models/PendingActionsModel';
import PendingActionsView from '../views/PendingActionsView';
import { logger } from '@/src/shared/services';
import { queryService } from '@/src/features';
import type { Query } from '@/src/shared/types';

export default function PendingActionsScreen() {
  const router = useRouter();
  const [actions, setActions] = useState<PendingAction[]>([]);

  const loadPendingActions = useCallback(async () => {
    try {
      logger.info('Fetching request log (pending actions)');
      const result = await queryService.fetchAllQueries();
      
      if (result.success && result.data?.data) {
        const payload = result.data.data as any;
        let queryList: Query[] = [];

        // Parse the response (same structure as track_req screen)
        if (Array.isArray(payload)) {
          queryList = payload;
        } else if (Array.isArray(payload?.data)) {
          queryList = payload.data;
        } else if (typeof payload === 'object') {
          queryList = payload.querys || payload.queries || [];
        }

        // Map Query data to PendingAction format
        const pendingActions: PendingAction[] = queryList.map((query: any) => {
          const status = (query.status || 'pending').toLowerCase();
          
          return {
            id: query.id || query.queryid || query.queid || '',
            title: query.queryno || `Request #${(query.id || '').substring(0, 8)}`,
            description: query.descrip || 'No description available',
            type: mapCategoryToType(query.categoryId || query.catagoryid || ''),
            priority: mapStatusToPriority(status),
            dueDate: query.createdAt || query.createdat || new Date().toISOString(),
            assignedBy: 'Support Team',
            status: mapQueryStatus(status),
          };
        });

        logger.info('Request log loaded successfully');
        setActions(pendingActions);
      } else {
        logger.warn('No pending actions found');
        setActions([]);
      }
    } catch (error) {
      logger.error('Error loading pending actions', error);
      setActions([]);
    }
  }, []);

  useEffect(() => {
    loadPendingActions();
  }, [loadPendingActions]);

  const mapCategoryToType = (categoryId?: string): 'approval' | 'review' | 'submission' | 'verification' => {
    // Map category IDs to action types
    // You can customize this based on your actual category IDs
    if (!categoryId) return 'review';
    
    const catId = String(categoryId).toLowerCase();
    if (catId.includes('exam') || catId.includes('academic')) return 'approval';
    if (catId.includes('document') || catId.includes('certificate')) return 'verification';
    if (catId.includes('fee') || catId.includes('payment')) return 'submission';
    return 'review';
  };

  const mapStatusToPriority = (status: string): 'high' | 'medium' | 'low' => {
    switch (status) {
      case 'pending': return 'high';
      case 'in-progress': return 'medium';
      case 'resolved': return 'low';
      case 'closed': return 'low';
      default: return 'medium';
    }
  };

  const mapQueryStatus = (status: string): 'pending' | 'in-progress' | 'overdue' => {
    switch (status) {
      case 'pending': return 'pending';
      case 'in-progress': return 'in-progress';
      case 'resolved': return 'pending'; // Show as completed but still pending final closure
      case 'closed': return 'pending';
      default: return 'pending';
    }
  };

  const handleActionPress = (action: PendingAction) => {
    // Navigate to request details screen
    logger.info('Action pressed');
    router.push({
      pathname: '/(app)/screens/Details',
      params: { quid: action.id },
    });
  };

  return (
    <PendingActionsView 
      actions={actions}
      onActionPress={handleActionPress}
    />
  );
}
