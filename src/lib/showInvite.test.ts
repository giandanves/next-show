import {describe, expect, it} from "vitest"
import {showInvitePath, showInviteUnavailableReason} from "./showInvite"

describe("showInvite", () => {
  it("builds the admin invite path", () => {
    expect(showInvitePath("abc")).toBe("/admin/invites/shows/abc")
  })

  it("rejects missing, consumed, and expired invites", () => {
    const now = new Date("2026-12-29T12:00:00Z")
    expect(showInviteUnavailableReason(null, now)).toBe("Invite not found")
    expect(
      showInviteUnavailableReason(
        {expiresAt: new Date("2026-12-30T12:00:00Z"), consumedAt: now},
        now,
      ),
    ).toBe("This invite has already been used")
    expect(
      showInviteUnavailableReason(
        {expiresAt: new Date("2026-12-28T12:00:00Z"), consumedAt: null},
        now,
      ),
    ).toBe("This invite has expired")
    expect(
      showInviteUnavailableReason(
        {expiresAt: new Date("2026-12-30T12:00:00Z"), consumedAt: null},
        now,
      ),
    ).toBeNull()
  })
})
