/**
 * Pictures people upload, and the ones that come with a sign-in.
 *
 * Run: npm run test:security
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { loginPicture } from "../../lib/auth/loginPicture.ts";
import { jpegSize } from "../../lib/security/jpeg.ts";

/** The parts of a JPEG that say what it is: a header, a table and the frame. */
const jpeg = (width, height, frame = 0xc0) =>
  Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 1, 0xff, 0xc4, 0, 3, 9, 0xff, frame, 0, 11, 8, height >> 8, height & 255, width >> 8, width & 255, 1, 1, 0x11, 0, 0xff, 0xd9]);

describe("an uploaded picture", () => {
  it("says its size, whichever kind of JPEG it is", () => {
    assert.deepEqual(jpegSize(jpeg(256, 256)), { width: 256, height: 256 });
    assert.deepEqual(jpegSize(jpeg(65535, 300, 0xc2)), { width: 65535, height: 300 });
  });
  it("is nothing else with another name", () => {
    const text = (s) => new TextEncoder().encode(s);
    for (const bytes of [new Uint8Array(), text("<svg onload=alert(1)>"), text("GIF89a"), Uint8Array.from([0x89, 0x50, 0x4e, 0x47]), jpeg(256, 256).slice(0, -2), Uint8Array.from([0xff, 0xd8, ...text("<script>"), 0xff, 0xd9]), Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0xff, 0xd9])])
      assert.equal(jpegSize(bytes), null);
  });
});

describe("the picture of a sign-in", () => {
  const google = "https://lh3.googleusercontent.com/a/x=s96-c";
  const github = "https://avatars.githubusercontent.com/u/1?v=4";
  it("is Google's or GitHub's, also when that was connected later", () => {
    assert.deepEqual(loginPicture({ user_metadata: { picture: google } }), { url: google, from: "Google" });
    assert.deepEqual(loginPicture({ user_metadata: {}, identities: [{ identity_data: {} }, { identity_data: { avatar_url: github } }] }), { url: github, from: "GitHub" });
  });
  it("is never an address someone made up", () => {
    for (const avatar_url of ["http://lh3.googleusercontent.com/a", "https://lh3.googleusercontent.com.evil.test/a", "javascript:alert(1)", "", null, 7]) assert.equal(loginPicture({ user_metadata: { avatar_url } }), null);
  });
});
