/**
 * claim controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::claim.claim', ({ strapi }) => ({
  async update(ctx) {
    const { id } = ctx.params; // This is documentId in Strapi v5
    const { data } = ctx.request.body;

    strapi.log.info(`[Claim Controller] Update called for claim ${id}`);
    strapi.log.info(`[Claim Controller] Request data:`, JSON.stringify(data, null, 2));

    // Call default update first
    const response = await super.update(ctx);

    // If statusClaim changed to "approved"
    if (data?.statusClaim === 'approved') {
      strapi.log.info(`[Claim Controller] StatusClaim is approved, checking item...`);
      
      try {
        // Try multiple ways to get the item
        let itemDocumentId = null;
        
        // Method 1: Try to get from response data
        if (response?.data?.item) {
          itemDocumentId = response.data.item.documentId || String(response.data.item.id);
          strapi.log.info(`[Claim Controller] Found item from response: ${itemDocumentId}`);
        }
        
        // Method 2: If not in response, try to fetch claim with populate
        if (!itemDocumentId) {
          const updatedClaim = await strapi.documents('api::claim.claim').findOne({
            documentId: id,
            populate: ['item'],
          });

          strapi.log.info(`[Claim Controller] Updated claim:`, JSON.stringify({
            hasItem: !!updatedClaim?.item,
            itemId: updatedClaim?.item?.id,
            itemDocumentId: updatedClaim?.item?.documentId,
            itemData: updatedClaim?.item,
          }, null, 2));

          if (updatedClaim?.item) {
            itemDocumentId = updatedClaim.item.documentId 
              ? String(updatedClaim.item.documentId)
              : String(updatedClaim.item.id);
            strapi.log.info(`[Claim Controller] Found item from populate: ${itemDocumentId}`);
          }
        }

        // Method 3: Query database directly to get item_id (most reliable)
        if (!itemDocumentId) {
          try {
            const claimRecord = await strapi.db.query('api::claim.claim').findOne({
              where: { documentId: id },
              populate: ['item'],
            });
            
            strapi.log.info(`[Claim Controller] Database query result:`, JSON.stringify({
              hasItem: !!claimRecord?.item,
              itemId: (claimRecord as any)?.item?.id,
              itemDocumentId: (claimRecord as any)?.item?.documentId,
              itemData: (claimRecord as any)?.item,
            }, null, 2));
            
            if ((claimRecord as any)?.item) {
              const item = (claimRecord as any).item;
              itemDocumentId = item.documentId 
                ? String(item.documentId)
                : String(item.id);
              strapi.log.info(`[Claim Controller] Found item from database query: ${itemDocumentId}`);
            }
          } catch (dbError) {
            strapi.log.warn(`[Claim Controller] Database query method failed:`, dbError);
          }
        }

        if (itemDocumentId) {
          strapi.log.info(`[Claim Controller] Updating item ${itemDocumentId} status to claimed`);

          try {
            // Update item status to "claimed" using documentId
            await strapi.documents('api::item.item').update({
              documentId: itemDocumentId,
              data: {
                statusItem: 'claimed',
              },
            });

            strapi.log.info(`[Claim Controller] Item ${itemDocumentId} updated successfully`);

            // Publish the item immediately after update
            await strapi.documents('api::item.item').publish({
              documentId: itemDocumentId,
            });

            strapi.log.info(`[Claim Controller] Successfully updated and published item ${itemDocumentId} status to claimed`);
          } catch (updateError) {
            strapi.log.error(`[Claim Controller] Error updating item ${itemDocumentId}:`, updateError);
            strapi.log.error(`[Claim Controller] Error stack:`, updateError.stack);
          }
        } else {
          strapi.log.warn(`[Claim Controller] Claim ${id} does not have an associated item or item could not be found`);
        }
      } catch (error) {
        // Log error but don't fail the claim update
        strapi.log.error('[Claim Controller] Error in approval process:', error);
        strapi.log.error('[Claim Controller] Error details:', JSON.stringify(error, null, 2));
        if (error.stack) {
          strapi.log.error('[Claim Controller] Error stack:', error.stack);
        }
      }
    } else {
      strapi.log.info(`[Claim Controller] StatusClaim is not approved (${data?.statusClaim}), skipping item update`);
    }

    return response;
  },
}));
