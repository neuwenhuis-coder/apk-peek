import { unzipSync } from "fflate";

export type ApkMetadata = {
  packageName: string;
  versionName: string | null;
  versionCode: string | null;
  minSdkVersion: string;
  permissions: string[];
};

const NO_INDEX = 0xffffffff;
const RES_XML_TYPE = 0x0003;
const RES_STRING_POOL_TYPE = 0x0001;
const RES_XML_START_ELEMENT_TYPE = 0x0102;
const TYPE_STRING = 0x03;
const TYPE_INT_DEC = 0x10;
const TYPE_INT_HEX = 0x11;
const TYPE_INT_BOOLEAN = 0x12;
const MAX_MANIFEST_STRINGS = 100_000;
const MAX_MANIFEST_SIZE_BYTES = 16 * 1024 * 1024;

function assertRange(view: DataView, offset: number, length: number, end = view.byteLength) {
  if (offset < 0 || length < 0 || offset + length > end || offset + length > view.byteLength) {
    throw new Error("The APK manifest is malformed or incomplete.");
  }
}

function readU16(view: DataView, offset: number, end = view.byteLength) {
  assertRange(view, offset, 2, end);
  return view.getUint16(offset, true);
}

function readU32(view: DataView, offset: number, end = view.byteLength) {
  assertRange(view, offset, 4, end);
  return view.getUint32(offset, true);
}

function readLength8(view: DataView, offset: number, end: number): { length: number; next: number } {
  const first = readU16(view, offset, end) & 0xff;
  if ((first & 0x80) === 0) return { length: first, next: offset + 1 };
  const second = readU16(view, offset + 1, end) & 0xff;
  return { length: ((first & 0x7f) << 8) | second, next: offset + 2 };
}

function readLength16(view: DataView, offset: number, end: number): { length: number; next: number } {
  const first = readU16(view, offset, end);
  if ((first & 0x8000) === 0) return { length: first, next: offset + 2 };
  const second = readU16(view, offset + 2, end);
  return { length: ((first & 0x7fff) << 16) | second, next: offset + 4 };
}

function decodeUtf8(bytes: Uint8Array, offset: number, length: number): string {
  const end = offset + length;
  let output = "";
  for (let i = offset; i < end; ) {
    const first = bytes[i++];
    let codePoint: number;
    if (first < 0x80) {
      codePoint = first;
    } else if ((first & 0xe0) === 0xc0 && i < end) {
      codePoint = ((first & 0x1f) << 6) | (bytes[i++] & 0x3f);
    } else if ((first & 0xf0) === 0xe0 && i + 1 < end) {
      codePoint = ((first & 0x0f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f);
    } else if ((first & 0xf8) === 0xf0 && i + 2 < end) {
      codePoint = ((first & 0x07) << 18) | ((bytes[i++] & 0x3f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f);
    } else {
      codePoint = 0xfffd;
    }

    if (codePoint <= 0xffff) {
      output += String.fromCharCode(codePoint);
    } else {
      const adjusted = codePoint - 0x10000;
      output += String.fromCharCode(0xd800 + (adjusted >> 10), 0xdc00 + (adjusted & 0x3ff));
    }
  }
  return output;
}

function readStringPool(bytes: Uint8Array, view: DataView, chunkOffset: number, chunkEnd: number): string[] {
  const headerSize = readU16(view, chunkOffset + 2, chunkEnd);
  const stringCount = readU32(view, chunkOffset + 8, chunkEnd);
  const flags = readU32(view, chunkOffset + 16, chunkEnd);
  const stringsStart = readU32(view, chunkOffset + 20, chunkEnd);
  if (stringCount > MAX_MANIFEST_STRINGS) throw new Error("The APK manifest contains too many strings.");

  const offsetsStart = chunkOffset + headerSize;
  assertRange(view, offsetsStart, stringCount * 4, chunkEnd);
  const poolEnd = chunkEnd;
  const isUtf8 = (flags & 0x100) !== 0;
  const strings: string[] = [];

  for (let index = 0; index < stringCount; index += 1) {
    const relativeOffset = readU32(view, offsetsStart + index * 4, poolEnd);
    let cursor = chunkOffset + stringsStart + relativeOffset;
    if (cursor < chunkOffset || cursor >= poolEnd) throw new Error("The APK manifest has an invalid string table.");

    if (isUtf8) {
      const utf16Length = readLength8(view, cursor, poolEnd);
      const byteLength = readLength8(view, utf16Length.next, poolEnd);
      assertRange(view, byteLength.next, byteLength.length, poolEnd);
      strings.push(decodeUtf8(bytes, byteLength.next, byteLength.length));
    } else {
      const utf16Length = readLength16(view, cursor, poolEnd);
      assertRange(view, utf16Length.next, utf16Length.length * 2, poolEnd);
      let value = "";
      let codeUnits: number[] = [];
      for (let unit = 0; unit < utf16Length.length; unit += 1) {
        codeUnits.push(readU16(view, utf16Length.next + unit * 2, poolEnd));
        if (codeUnits.length === 4096) {
          value += String.fromCharCode(...codeUnits);
          codeUnits = [];
        }
      }
      if (codeUnits.length > 0) value += String.fromCharCode(...codeUnits);
      strings.push(value);
    }
  }
  return strings;
}

type AttributeValue = string | number | boolean | null;

type ManifestAttributes = Record<string, AttributeValue>;

function readAttributeValue(
  view: DataView,
  strings: string[],
  offset: number,
  end: number,
): AttributeValue {
  const rawValueIndex = readU32(view, offset + 8, end);
  const dataType = readU16(view, offset + 14, end) & 0xff;
  const data = readU32(view, offset + 16, end);

  if (rawValueIndex !== NO_INDEX) return strings[rawValueIndex] ?? null;
  if (dataType === TYPE_STRING) return strings[data] ?? null;
  if (dataType === TYPE_INT_DEC) return data;
  if (dataType === TYPE_INT_HEX) return `0x${data.toString(16)}`;
  if (dataType === TYPE_INT_BOOLEAN) return data !== 0;
  if (dataType === 0x01) return `@0x${data.toString(16)}`;
  return null;
}

function readStartElement(
  view: DataView,
  strings: string[],
  chunkOffset: number,
  chunkEnd: number,
): { name: string; attributes: ManifestAttributes } {
  const extensionOffset = chunkOffset + 16;
  const nameIndex = readU32(view, extensionOffset + 4, chunkEnd);
  const name = strings[nameIndex];
  if (!name) throw new Error("The APK manifest contains an invalid element name.");

  const attributeStart = readU16(view, extensionOffset + 8, chunkEnd);
  const attributeSize = readU16(view, extensionOffset + 10, chunkEnd);
  const attributeCount = readU16(view, extensionOffset + 12, chunkEnd);
  if (attributeSize < 20 || attributeCount > 4096) throw new Error("The APK manifest has invalid attributes.");

  const attributesOffset = extensionOffset + attributeStart;
  assertRange(view, attributesOffset, attributeCount * attributeSize, chunkEnd);
  const attributes: ManifestAttributes = {};

  for (let index = 0; index < attributeCount; index += 1) {
    const offset = attributesOffset + index * attributeSize;
    const attributeNameIndex = readU32(view, offset + 4, chunkEnd);
    const attributeName = strings[attributeNameIndex];
    if (!attributeName) continue;
    attributes[attributeName] = readAttributeValue(view, strings, offset, chunkEnd);
  }
  return { name, attributes };
}

function toDisplayString(value: AttributeValue | undefined): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value === "boolean") return value ? "true" : "false";
  return String(value);
}

export function parseBinaryAndroidManifest(bytes: Uint8Array): ApkMetadata {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.byteLength < 8 || readU16(view, 0) !== RES_XML_TYPE) {
    throw new Error("This file does not contain a readable Android APK manifest.");
  }

  const xmlSize = readU32(view, 4);
  const xmlEnd = Math.min(xmlSize, bytes.byteLength);
  if (xmlSize > bytes.byteLength || xmlEnd < 8) throw new Error("The APK manifest is incomplete.");

  let cursor = readU16(view, 2);
  let strings: string[] | null = null;
  let packageName: string | null = null;
  let versionName: string | null = null;
  let versionCode: string | null = null;
  let minSdkVersion: string | null = null;
  const permissions = new Set<string>();

  while (cursor + 8 <= xmlEnd) {
    const chunkType = readU16(view, cursor, xmlEnd);
    const headerSize = readU16(view, cursor + 2, xmlEnd);
    const chunkSize = readU32(view, cursor + 4, xmlEnd);
    if (headerSize < 8 || chunkSize < headerSize || cursor + chunkSize > xmlEnd) {
      throw new Error("The APK manifest contains an invalid data block.");
    }
    const chunkEnd = cursor + chunkSize;

    if (chunkType === RES_STRING_POOL_TYPE) {
      strings = readStringPool(bytes, view, cursor, chunkEnd);
    } else if (chunkType === RES_XML_START_ELEMENT_TYPE) {
      if (!strings) throw new Error("The APK manifest is missing its string table.");
      const element = readStartElement(view, strings, cursor, chunkEnd);
      if (element.name === "manifest") {
        packageName = toDisplayString(element.attributes.package);
        versionName = toDisplayString(element.attributes.versionName);
        versionCode = toDisplayString(element.attributes.versionCode);
      } else if (element.name === "uses-sdk") {
        minSdkVersion = toDisplayString(element.attributes.minSdkVersion);
      } else if (element.name.startsWith("uses-permission")) {
        const permission = toDisplayString(element.attributes.name);
        if (permission) permissions.add(permission);
      }
    }
    cursor = chunkEnd;
  }

  if (!packageName) throw new Error("The APK manifest does not contain a package name.");
  return {
    packageName,
    versionName,
    versionCode,
    minSdkVersion: minSdkVersion ?? "1 (default)",
    permissions: Array.from(permissions).sort((left, right) => left.localeCompare(right)),
  };
}

export function inspectApk(bytes: Uint8Array): ApkMetadata {
  let archive: Record<string, Uint8Array>;
  let oversizedManifest = false;
  try {
    archive = unzipSync(bytes, {
      filter: (file) => {
        if (file.name !== "AndroidManifest.xml") return false;
        if (file.originalSize > MAX_MANIFEST_SIZE_BYTES) {
          oversizedManifest = true;
          return false;
        }
        return true;
      },
    });
  } catch {
    throw new Error("This file is not a valid, readable APK archive.");
  }

  if (oversizedManifest) {
    throw new Error("The Android manifest is larger than 16 MB and cannot be safely inspected.");
  }
  const manifest = archive["AndroidManifest.xml"];
  if (!manifest) throw new Error("No Android manifest was found in this APK.");
  return parseBinaryAndroidManifest(manifest);
}
