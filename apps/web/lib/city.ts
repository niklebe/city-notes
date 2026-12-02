// @feature City Configuration (city-configuration)
// The City Entry this web app was built for. next.config.ts inlines its id into every bundle, so
// server and client code read the same entry.
import { resolveCity } from '@city-notes/core/city';

export const city = resolveCity(process.env.BUILT_CITY);
