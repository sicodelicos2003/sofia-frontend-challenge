export const appEnvs = ["local"] as const;

export type AppEnv = (typeof appEnvs)[number];

export function getAppEnv(): AppEnv {
  const value = process.env.NEXT_PUBLIC_APP_ENV;

  if (value === "local") {
    return value;
  }

  throw new Error(`Unsupported APP_ENV: ${value}`);
}
