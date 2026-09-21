import { msgid, ngettext, t } from "ttag";
import _ from "underscore";

import { isPK } from "metabase-lib/v1/types/utils/isa";
import type {
  DatasetColumn,
  RowValues,
  VisualizationSettings,
} from "metabase-types/api";

export const ENTITY_TYPE_COLUMN_NAME = "Map Plotting__entity_type";
export const ENTITY_ID_COLUMN_NAME = "Map Plotting__entity_id";

export const DEFAULT_POLL_MINUTES = 5;

export interface PollRequest {
  url: string;
  entityType: string;
  entityId: string | number;
  minutes: number;
}

type PollSettings = Pick<
  VisualizationSettings,
  "map.poll_url" | "map.poll_minutes"
>;

export function buildPollRequest(
  cols: DatasetColumn[],
  row: RowValues,
  settings: PollSettings,
): PollRequest | null {
  const url = settings["map.poll_url"]?.trim();
  if (!url) {
    return null;
  }

  const entityTypeIndex = cols.findIndex(
    (col) => col.name === ENTITY_TYPE_COLUMN_NAME,
  );
  if (entityTypeIndex < 0) {
    return null;
  }
  const entityType = row[entityTypeIndex];
  if (entityType == null || entityType === "") {
    return null;
  }

  const explicitIdIndex = cols.findIndex(
    (col) => col.name === ENTITY_ID_COLUMN_NAME,
  );
  const entityIdIndex =
    explicitIdIndex >= 0 ? explicitIdIndex : _.findIndex(cols, isPK);
  const entityId = entityIdIndex >= 0 ? row[entityIdIndex] : null;
  if (typeof entityId !== "string" && typeof entityId !== "number") {
    return null;
  }

  return {
    url,
    entityType: String(entityType),
    entityId,
    minutes: settings["map.poll_minutes"] ?? DEFAULT_POLL_MINUTES,
  };
}

export async function sendPollRequest(request: PollRequest): Promise<void> {
  const response = await fetch(request.url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      entity_type: request.entityType,
      entity_id: request.entityId,
      minutes: request.minutes,
    }),
  });
  if (!response.ok) {
    throw new Error(t`Poll request failed (${response.status})`);
  }
}

// Leaflet popups take plain DOM, so this is built without React on purpose.
export function createPollPopupContent(request: PollRequest): HTMLElement {
  const container = document.createElement("div");
  container.className = "carina-poll-popup";

  const title = document.createElement("div");
  title.className = "carina-poll-popup-title";
  title.textContent = `${request.entityType} ${request.entityId}`;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "carina-poll-popup-button";
  button.textContent = ngettext(
    msgid`Poll for ${request.minutes} minute`,
    `Poll for ${request.minutes} minutes`,
    request.minutes,
  );

  const status = document.createElement("div");
  status.className = "carina-poll-popup-status";

  button.addEventListener("click", async () => {
    button.disabled = true;
    status.textContent = t`Requesting real-time polling…`;
    try {
      await sendPollRequest(request);
      status.textContent = t`Real-time polling requested`;
    } catch (error) {
      button.disabled = false;
      status.textContent =
        error instanceof Error ? error.message : t`Poll request failed`;
    }
  });

  container.append(title, button, status);
  return container;
}
