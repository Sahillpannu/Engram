import { AgentStateType } from "../state.js";

/**
 * Responder node — intentionally thin.
 *
 * The planner already sets `final_response`. This node exists as a
 * clean extension point: add Markdown formatting, translation, TTS
 * conversion, or response auditing here without touching the graph topology.
 */
export async function responder(
  state: AgentStateType
): Promise<Partial<AgentStateType>> {
  const raw = state.final_response ?? "";

  // Normalise: strip leading/trailing whitespace
  const formatted = raw.trim();

  return { final_response: formatted };
}
