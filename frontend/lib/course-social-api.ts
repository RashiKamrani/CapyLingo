import type { LearningPath } from "./api";
const configured = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8001";
const apiRoot = configured.replace(/\/+$/, "").replace(/\/api$/, "") + "/api";
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const result = await fetch(apiRoot + path, {
    ...init, cache: "no-store", headers: {"Content-Type":"application/json", ...init?.headers},
  });
  if (!result.ok) throw new Error("Could not load " + path + " (" + result.status + ")");
  return result.json() as Promise<T>;
}
export type LanguageCode = "es" | "fr";
export interface SocialLists { following: string[]; followers: string[] }
export const getCoursePath = (language: LanguageCode) => request<LearningPath>("/path?language="+language);
export const getSocial = () => request<SocialLists>("/social");
export const toggleSocial = (username:string, follow:boolean) => request<SocialLists>("/social/follow",{method:"POST",body:JSON.stringify({username,follow})});
