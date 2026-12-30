import {describe, expect, it} from "vitest"
import {creatorNeedsEmailVerification} from "./emailVerification"

describe("emailVerification", () => {
  it("blocks unverified CREATOR", () => {
    expect(creatorNeedsEmailVerification("CREATOR", null)).toBe(true)
  })

  it("allows verified CREATOR", () => {
    expect(creatorNeedsEmailVerification("CREATOR", new Date())).toBe(false)
  })

  it("does not block ADMIN or USER", () => {
    expect(creatorNeedsEmailVerification("ADMIN", null)).toBe(false)
    expect(creatorNeedsEmailVerification("USER", null)).toBe(false)
  })
})
