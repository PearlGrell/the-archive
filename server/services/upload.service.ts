import sharp from "sharp";
import { ENV } from "../config/env.js";

export async function uploadImageToGitHub(
  file: Express.Multer.File,
  userId: number,
  photoId: string,
  mimeExtension: string
): Promise<string> {
  const {
    GITHUB_TOKEN,
    GITHUB_OWNER,
    GITHUB_REPO,
    GITHUB_BRANCH,
  } = ENV;

  const GITHUB_API = "https://api.github.com";

  const optimized = await sharp(file.buffer)
    .resize({ width: 1920, withoutEnlargement: true })
    .toBuffer();

  const filename = `${photoId}.${mimeExtension}`;

  const path = `images/users/${userId}/${filename}`;

  const content = optimized.toString("base64");

  const res = await fetch(
    `${GITHUB_API}/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${path}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
      },
      body: JSON.stringify({
        message: `Upload image ${filename}`,
        content,
        branch: GITHUB_BRANCH,
      }),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`GitHub upload failed: ${err}`);
  }

  return `https://cdn.jsdelivr.net/gh/${GITHUB_OWNER}/${GITHUB_REPO}@${GITHUB_BRANCH}/${path}`;
}

export async function deleteImageFromGitHub(
  userId: number,
  photoId: string
): Promise<void> {
  const {
    GITHUB_TOKEN,
    GITHUB_OWNER,
    GITHUB_REPO,
    GITHUB_BRANCH,
  } = ENV;

  const GITHUB_API = "https://api.github.com";

  const filename = `${photoId}.webp`;
  const path = `images/users/${userId}/${filename}`;

  // First, get the file's SHA (required for deletion)
  const getRes = await fetch(
    `${GITHUB_API}/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${path}`,
    {
      headers: {
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
      },
    }
  );

  if (!getRes.ok) {
    // If file doesn't exist, no need to delete
    if (getRes.status === 404) {
      return;
    }
    const err = await getRes.text();
    throw new Error(`Failed to get file SHA: ${err}`);
  }

  const fileData = await getRes.json();
  const sha = fileData.sha;

  // Now delete the file
  const deleteRes = await fetch(
    `${GITHUB_API}/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${path}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
      },
      body: JSON.stringify({
        message: `Delete image ${filename}`,
        sha,
        branch: GITHUB_BRANCH,
      }),
    }
  );

  if (!deleteRes.ok) {
    const err = await deleteRes.text();
    throw new Error(`GitHub deletion failed: ${err}`);
  }
}
