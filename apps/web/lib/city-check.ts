// @feature City Configuration (city-configuration)

/** A web app serves only the city it was built for: pages and bundles already contain it. */
export function assertBuiltFor(built: string | undefined, runtime: string | undefined) {
  if (built !== runtime)
    throw new Error(
      `CITY is "${runtime ?? ''}" but this web app was built for "${built ?? ''}". ` +
        'Set CITY to that city, or build the app again.',
    );
}
