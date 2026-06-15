/**
 * Corsair API client helper.
 *
 * All Corsair tool calls route through a single authenticated endpoint.
 * The operation string uses dot-notation: "gmail.db.messages.search", etc.
 */

const CORSAIR_API_KEY = process.env.CORSAIR_API_KEY!;
const CORSAIR_INSTANCE_ID = process.env.CORSAIR_INSTANCE_ID!;

export async function corsairRun(
  tenantId: string,
  operation: string,
  params: Record<string, unknown>
): Promise<unknown> {
  const url = `https://api.corsair.dev/v1/instances/${CORSAIR_INSTANCE_ID}/tenants/${tenantId}/run`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${CORSAIR_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ operation, params }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "<no body>");
    throw new Error(
      `Corsair operation "${operation}" failed with status ${response.status}: ${text}`
    );
  }

  return response.json();
}
