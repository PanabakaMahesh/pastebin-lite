import { kv } from '@vercel/kv';

// This creates a key for our database like "paste:abc1234"
const getKey = (id) => `paste:${id}`;

export async function createPaste(id, data) {
  // Save the data to Redis (Vercel KV)
  await kv.set(getKey(id), data);
}

export async function getPaste(id) {
  const data = await kv.get(getKey(id));
  return data;
}

export async function deletePaste(id) {
  await kv.del(getKey(id));
}

export async function updatePaste(id, data) {
  // Update the data (used to decrease view count)
  await kv.set(getKey(id), data);
}