import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ClientApiError,
  isDraftResponse,
  isTriageResponse,
  postJson,
} from "./clientApi";
import { isPointerOutsideDialog } from "./dialogUtils";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("isPointerOutsideDialog", () => {
  const mockDialog = {
    getBoundingClientRect: () => ({
      left: 100,
      right: 500,
      top: 50,
      bottom: 450,
      width: 400,
      height: 400,
      x: 100,
      y: 50,
      toJSON: () => ({}),
    }),
  } as unknown as HTMLDialogElement;

  it("returns false when pointer is inside or on the dialog edge", () => {
    expect(isPointerOutsideDialog(mockDialog, 250, 200)).toBe(false);
    expect(isPointerOutsideDialog(mockDialog, 100, 50)).toBe(false);
    expect(isPointerOutsideDialog(mockDialog, 500, 450)).toBe(false);
  });

  it("returns true when pointer is outside any edge", () => {
    expect(isPointerOutsideDialog(mockDialog, 99, 200)).toBe(true);
    expect(isPointerOutsideDialog(mockDialog, 501, 200)).toBe(true);
    expect(isPointerOutsideDialog(mockDialog, 250, 49)).toBe(true);
    expect(isPointerOutsideDialog(mockDialog, 250, 451)).toBe(true);
  });
});

describe("isTriageResponse", () => {
  const validTriage = {
    impactLevel: "high",
    affectedRuleIds: ["esic-registration"],
    summary: {
      en: "English summary",
      hi: "Hindi summary",
      mr: "Marathi summary",
    },
    source: "precomputed",
  };

  it("accepts a valid TriageResult payload", () => {
    expect(isTriageResponse(validTriage)).toBe(true);
  });

  it("rejects malformed or incomplete payloads", () => {
    expect(isTriageResponse(null)).toBe(false);
    expect(isTriageResponse([])).toBe(false);
    expect(isTriageResponse({ ...validTriage, impactLevel: "critical" })).toBe(
      false
    );
    expect(isTriageResponse({ ...validTriage, affectedRuleIds: [123] })).toBe(
      false
    );
    expect(isTriageResponse({ ...validTriage, source: "manual" })).toBe(false);
    expect(isTriageResponse({ ...validTriage, summary: "not-an-object" })).toBe(
      false
    );
    expect(
      isTriageResponse({
        ...validTriage,
        summary: { en: "ok", hi: "ok" },
      })
    ).toBe(false);
  });
});

describe("isDraftResponse", () => {
  const validDraft = {
    documentText: "Application for registration",
    missingFields: ["PAN Number"],
    disclaimer: "Verify with CA.",
    language: "en",
    source: "fallback",
  };

  it("accepts a valid DraftDocumentResult payload", () => {
    expect(isDraftResponse(validDraft)).toBe(true);
  });

  it("rejects malformed or incomplete payloads", () => {
    expect(isDraftResponse(null)).toBe(false);
    expect(isDraftResponse({ ...validDraft, documentText: 42 })).toBe(false);
    expect(isDraftResponse({ ...validDraft, missingFields: "PAN" })).toBe(
      false
    );
    expect(isDraftResponse({ ...validDraft, disclaimer: null })).toBe(false);
    expect(isDraftResponse({ ...validDraft, language: "fr" })).toBe(false);
    expect(isDraftResponse({ ...validDraft, source: "unknown" })).toBe(false);
  });
});

describe("postJson", () => {
  it("returns validated data on a 200 JSON response", async () => {
    const payload = {
      impactLevel: "medium",
      affectedRuleIds: ["osh-electronic-reg"],
      summary: { en: "EN", hi: "HI", mr: "MR" },
      source: "ai",
    };

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(payload), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await postJson(
      "/api/triage-circular",
      { circularId: "c1" },
      isTriageResponse
    );
    expect(result).toEqual(payload);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("throws ClientApiError with serverMessage when server returns an error JSON body", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "Rate limited" }), {
          status: 429,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    await expect(
      postJson("/api/triage-circular", {}, isTriageResponse)
    ).rejects.toMatchObject({
      name: "ClientApiError",
      status: 429,
      serverMessage: "Rate limited",
    });
  });

  it("throws ClientApiError with null serverMessage when error JSON lacks error string", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "   " }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    try {
      await postJson("/api/triage-circular", {}, isTriageResponse);
      expect.fail("Expected postJson to throw");
    } catch (err) {
      expect(err).toBeInstanceOf(ClientApiError);
      expect((err as ClientApiError).status).toBe(400);
      expect((err as ClientApiError).serverMessage).toBeNull();
    }
  });

  it("throws ClientApiError when response body is invalid JSON", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response("<html>Bad Gateway</html>", {
          status: 502,
          headers: { "Content-Type": "text/html" },
        })
      )
    );

    await expect(
      postJson("/api/draft-document", {}, isDraftResponse)
    ).rejects.toMatchObject({
      name: "ClientApiError",
      status: 502,
      serverMessage: null,
    });
  });

  it("throws ClientApiError(502) when response JSON fails runtime schema guard", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ unexpected: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    await expect(
      postJson("/api/draft-document", {}, isDraftResponse)
    ).rejects.toMatchObject({
      name: "ClientApiError",
      status: 502,
      serverMessage: null,
    });
  });
});
