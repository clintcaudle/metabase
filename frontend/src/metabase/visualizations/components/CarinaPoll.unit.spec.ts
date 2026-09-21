import fetchMock from "fetch-mock";

import { createMockColumn } from "metabase-types/api/mocks";

import {
  ENTITY_ID_COLUMN_NAME,
  ENTITY_TYPE_COLUMN_NAME,
  buildPollRequest,
  createPollPopupContent,
  sendPollRequest,
} from "./CarinaPoll";

const POLL_URL = "http://scada.example.com/poll";

const ENTITY_TYPE_COLUMN = createMockColumn({ name: ENTITY_TYPE_COLUMN_NAME });
const ENTITY_ID_COLUMN = createMockColumn({ name: ENTITY_ID_COLUMN_NAME });
const PK_COLUMN = createMockColumn({ name: "id", semantic_type: "type/PK" });
const PLAIN_COLUMN = createMockColumn({ name: "name" });

describe("buildPollRequest", () => {
  it("returns null when no poll URL is configured", () => {
    const request = buildPollRequest(
      [ENTITY_TYPE_COLUMN, ENTITY_ID_COLUMN],
      ["transformer", 54],
      {},
    );
    expect(request).toBeNull();
  });

  it("returns null when the entity type column is missing", () => {
    const request = buildPollRequest(
      [ENTITY_ID_COLUMN, PLAIN_COLUMN],
      [54, "x"],
      {
        "map.poll_url": POLL_URL,
      },
    );
    expect(request).toBeNull();
  });

  it("builds a request from the entity type and entity id columns", () => {
    const request = buildPollRequest(
      [ENTITY_TYPE_COLUMN, ENTITY_ID_COLUMN],
      ["transformer", 54],
      { "map.poll_url": POLL_URL, "map.poll_minutes": 10 },
    );
    expect(request).toEqual({
      url: POLL_URL,
      entityType: "transformer",
      entityId: 54,
      minutes: 10,
    });
  });

  it("falls back to the primary key column for the entity id", () => {
    const request = buildPollRequest(
      [PK_COLUMN, ENTITY_TYPE_COLUMN],
      [72, "fuse"],
      { "map.poll_url": POLL_URL },
    );
    expect(request?.entityId).toBe(72);
    expect(request?.entityType).toBe("fuse");
  });

  it("defaults the poll duration", () => {
    const request = buildPollRequest(
      [ENTITY_TYPE_COLUMN, ENTITY_ID_COLUMN],
      ["transformer", 54],
      { "map.poll_url": POLL_URL },
    );
    expect(request?.minutes).toBe(5);
  });

  it("returns null when the row has no usable entity id", () => {
    const request = buildPollRequest(
      [ENTITY_TYPE_COLUMN, ENTITY_ID_COLUMN],
      ["transformer", null],
      { "map.poll_url": POLL_URL },
    );
    expect(request).toBeNull();
  });
});

describe("sendPollRequest", () => {
  afterEach(() => {
    fetchMock.removeRoutes().clearHistory();
  });

  it("posts the entity reference and duration as JSON", async () => {
    fetchMock.post(POLL_URL, 200);

    await sendPollRequest({
      url: POLL_URL,
      entityType: "transformer",
      entityId: 54,
      minutes: 5,
    });

    const lastCall = fetchMock.callHistory.lastCall();
    expect(JSON.parse(String(lastCall?.options.body))).toEqual({
      entity_type: "transformer",
      entity_id: 54,
      minutes: 5,
    });
  });

  it("throws on a non-2xx response", async () => {
    fetchMock.post(POLL_URL, 503);

    await expect(
      sendPollRequest({
        url: POLL_URL,
        entityType: "transformer",
        entityId: 54,
        minutes: 5,
      }),
    ).rejects.toThrow("503");
  });
});

describe("createPollPopupContent", () => {
  it("renders the entity reference and a poll button", () => {
    const content = createPollPopupContent({
      url: POLL_URL,
      entityType: "transformer",
      entityId: 54,
      minutes: 5,
    });

    expect(content.querySelector(".carina-poll-popup-title")?.textContent).toBe(
      "transformer 54",
    );
    expect(
      content.querySelector(".carina-poll-popup-button")?.textContent,
    ).toBe("Poll for 5 minutes");
  });
});
