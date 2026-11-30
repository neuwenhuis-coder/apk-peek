import { describe, expect, it } from "vitest";
import { zipSync } from "fflate";

import { inspectApk, parseBinaryAndroidManifest } from "./apk-inspector";

const STRINGS = [
  "manifest",
  "uses-sdk",
  "uses-permission",
  "package",
  "versionName",
  "versionCode",
  "minSdkVersion",
  "name",
  "org.example.sample",
  "1.4.2",
  "14",
  "26",
  "android.permission.CAMERA",
  "android.permission.INTERNET",
];

function encodeLength8(length: number): number[] {
  if (length < 0x80) return [length];
  return [((length >> 8) & 0x7f) | 0x80, length & 0xff];
}

function stringPoolChunk(strings: string[]): Uint8Array {
  const encoded = strings.map((value) => {
    const body = Array.from(new TextEncoder().encode(value));
    return [...encodeLength8(value.length), ...encodeLength8(body.length), ...body, 0];
  });
  const headerSize = 28;
  const offsetsSize = strings.length * 4;
  const stringsStart = headerSize + offsetsSize;
  const stringBytes = encoded.flat();
  const chunkSize = stringsStart + stringBytes.length;
  const chunk = new Uint8Array(chunkSize);
  const view = new DataView(chunk.buffer);
  view.setUint16(0, 0x0001, true);
  view.setUint16(2, headerSize, true);
  view.setUint32(4, chunkSize, true);
  view.setUint32(8, strings.length, true);
  view.setUint32(12, 0, true);
  view.setUint32(16, 0x100, true);
  view.setUint32(20, stringsStart, true);
  view.setUint32(24, 0, true);
  let stringOffset = 0;
  encoded.forEach((entry, index) => {
    view.setUint32(headerSize + index * 4, stringOffset, true);
    stringOffset += entry.length;
  });
  chunk.set(stringBytes, stringsStart);
  return chunk;
}

type Attribute = { name: string; value: string };

function startElementChunk(tagName: string, attributes: Attribute[]): Uint8Array {
  const chunkSize = 36 + attributes.length * 20;
  const chunk = new Uint8Array(chunkSize);
  const view = new DataView(chunk.buffer);
  view.setUint16(0, 0x0102, true);
  view.setUint16(2, 16, true);
  view.setUint32(4, chunkSize, true);
  view.setUint32(8, 1, true);
  view.setUint32(12, 0xffffffff, true);
  view.setUint32(16, 0xffffffff, true);
  view.setUint32(20, STRINGS.indexOf(tagName), true);
  view.setUint16(24, 20, true);
  view.setUint16(26, 20, true);
  view.setUint16(28, attributes.length, true);
  view.setUint16(30, 0, true);
  view.setUint16(32, 0, true);
  view.setUint16(34, 0, true);

  attributes.forEach((attribute, index) => {
    const offset = 36 + index * 20;
    view.setUint32(offset, 0xffffffff, true);
    view.setUint32(offset + 4, STRINGS.indexOf(attribute.name), true);
    view.setUint32(offset + 8, STRINGS.indexOf(attribute.value), true);
    view.setUint16(offset + 12, 8, true);
    view.setUint8(offset + 14, 0);
    view.setUint8(offset + 15, 0x03);
    view.setUint32(offset + 16, STRINGS.indexOf(attribute.value), true);
  });
  return chunk;
}

function makeManifest(includeSdk = true): Uint8Array {
  const chunks = [
    stringPoolChunk(STRINGS),
    startElementChunk("manifest", [
      { name: "package", value: "org.example.sample" },
      { name: "versionName", value: "1.4.2" },
      { name: "versionCode", value: "14" },
    ]),
  ];
  if (includeSdk) {
    chunks.push(startElementChunk("uses-sdk", [{ name: "minSdkVersion", value: "26" }]));
  }
  chunks.push(
    startElementChunk("uses-permission", [{ name: "name", value: "android.permission.INTERNET" }]),
    startElementChunk("uses-permission", [{ name: "name", value: "android.permission.CAMERA" }]),
    startElementChunk("uses-permission", [{ name: "name", value: "android.permission.CAMERA" }]),
  );

  const size = 8 + chunks.reduce((total, chunk) => total + chunk.length, 0);
  const xml = new Uint8Array(size);
  const view = new DataView(xml.buffer);
  view.setUint16(0, 0x0003, true);
  view.setUint16(2, 8, true);
  view.setUint32(4, size, true);
  let offset = 8;
  for (const chunk of chunks) {
    xml.set(chunk, offset);
    offset += chunk.length;
  }
  return xml;
}

describe("APK metadata inspection", () => {
  it("reads package version, minimum SDK, and unique requested permissions", () => {
    const metadata = parseBinaryAndroidManifest(makeManifest());
    expect(metadata).toEqual({
      packageName: "org.example.sample",
      versionName: "1.4.2",
      versionCode: "14",
      minSdkVersion: "26",
      permissions: ["android.permission.CAMERA", "android.permission.INTERNET"],
    });
  });

  it("reports Android's default minimum SDK when uses-sdk is omitted", () => {
    const metadata = parseBinaryAndroidManifest(makeManifest(false));
    expect(metadata.minSdkVersion).toBe("1 (default)");
  });

  it("extracts only the Android manifest from an APK ZIP", () => {
    const archive = zipSync({
      "AndroidManifest.xml": makeManifest(),
      "assets/ignored.bin": new Uint8Array([9, 8, 7]),
    });
    expect(inspectApk(archive).packageName).toBe("org.example.sample");
  });

  it("rejects a file that is not an APK ZIP", () => {
    expect(() => inspectApk(new TextEncoder().encode("not an apk"))).toThrow("valid, readable APK archive");
  });

  it("rejects an oversized manifest before inflating it", () => {
    const archive = zipSync({ "AndroidManifest.xml": new Uint8Array(16 * 1024 * 1024 + 1) });
    expect(() => inspectApk(archive)).toThrow("larger than 16 MB");
  });
});
