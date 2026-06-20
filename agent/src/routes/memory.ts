import { Hono } from "hono";
import { qdrantClient } from "../lib/qdrant.js";

export const memoryRouter = new Hono();

const COLLECTION = process.env.QDRANT_COLLECTION!;

// GET /memory/:tenantId - Retrieve all memories for a tenant using scroll
memoryRouter.get("/:tenantId", async (c) => {
  const tenantId = c.req.param("tenantId");
  console.log(`[AGENT] Fetching memories for tenant=${tenantId}`);

  try {
    const filter = {
      must: [{ key: "tenant_id", match: { value: tenantId } }]
    };

    // Use scroll to retrieve all vectors for the tenant (up to 100)
    const result = await qdrantClient.scroll(COLLECTION, {
      filter,
      limit: 100,
      with_payload: true
    });

    const memories = result.points.map((p) => ({
      id: String(p.id),
      content: String(p.payload?.content ?? ""),
      source: String(p.payload?.source ?? "unknown"),
      type: String(p.payload?.type ?? "unknown"),
      date: String(p.payload?.date ?? new Date().toISOString()),
      category: p.payload?.category ? String(p.payload.category) : undefined,
    }));

    return c.json({ success: true, memories });
  } catch (err: any) {
    console.error(`[AGENT] Error getting memories for ${tenantId}:`, err);
    return c.json({ success: false, error: err.message || String(err) }, 500);
  }
});

// DELETE /memory/:tenantId/:pointId - Delete a single memory point
memoryRouter.delete("/:tenantId/:pointId", async (c) => {
  const tenantId = c.req.param("tenantId");
  const pointId = c.req.param("pointId");
  console.log(`[AGENT] Deleting memory pointId=${pointId} for tenant=${tenantId}`);

  try {
    // Delete target point from collection
    await qdrantClient.delete(COLLECTION, {
      points: [pointId]
    });

    return c.json({ success: true, message: `Memory ${pointId} deleted` });
  } catch (err: any) {
    console.error(`[AGENT] Error deleting memory ${pointId}:`, err);
    return c.json({ success: false, error: err.message || String(err) }, 500);
  }
});

// DELETE /memory/:tenantId - Wipe all memories for a tenant
memoryRouter.delete("/:tenantId", async (c) => {
  const tenantId = c.req.param("tenantId");
  console.log(`[AGENT] Wiping all memories for tenant=${tenantId}`);

  try {
    const filter = {
      must: [{ key: "tenant_id", match: { value: tenantId } }]
    };

    // Delete matching points from collection
    await qdrantClient.delete(COLLECTION, { filter });

    return c.json({ success: true, message: `All memories deleted for tenant ${tenantId}` });
  } catch (err: any) {
    console.error(`[AGENT] Error wiping memories for ${tenantId}:`, err);
    return c.json({ success: false, error: err.message || String(err) }, 500);
  }
});
