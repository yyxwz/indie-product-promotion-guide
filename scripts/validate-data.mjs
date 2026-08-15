import { readFile } from "node:fs/promises";

const raw = await readFile(new URL("../data/channels.json", import.meta.url), "utf8");
const data = JSON.parse(raw);
const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");

if (!Array.isArray(data.channels)) {
  throw new Error("data.channels must be an array");
}

const required = [
  "id",
  "name",
  "region",
  "category",
  "suitable_for",
  "purpose",
  "cost",
  "url",
  "verification",
  "note"
];

const ids = new Set();
const urls = new Set();

for (const [index, channel] of data.channels.entries()) {
  for (const field of required) {
    if (!(field in channel)) {
      throw new Error(`channel ${index + 1} is missing ${field}`);
    }
  }

  if (channel.id !== index + 1) {
    throw new Error(`channel ids must be continuous: expected ${index + 1}, got ${channel.id}`);
  }
  if (ids.has(channel.id)) {
    throw new Error(`duplicate id: ${channel.id}`);
  }
  if (urls.has(channel.url)) {
    throw new Error(`duplicate url: ${channel.url}`);
  }
  if (!channel.url.startsWith("https://")) {
    throw new Error(`url must use https: ${channel.url}`);
  }
  if (!Array.isArray(channel.suitable_for) || channel.suitable_for.length === 0) {
    throw new Error(`suitable_for must be a non-empty array: ${channel.name}`);
  }
  if (!Array.isArray(channel.purpose) || channel.purpose.length === 0) {
    throw new Error(`purpose must be a non-empty array: ${channel.name}`);
  }
  if (!readme.includes(channel.name)) {
    throw new Error(`README is missing channel name: ${channel.name}`);
  }
  if (!readme.includes(channel.url)) {
    throw new Error(`README is missing channel url: ${channel.url}`);
  }

  ids.add(channel.id);
  urls.add(channel.url);
}

if (data.channels.length !== 32) {
  throw new Error(`expected 32 channels in v1, got ${data.channels.length}`);
}

console.log(`Validated ${data.channels.length} channels. Last verified: ${data.last_verified}`);
