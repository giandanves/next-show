/** Smoke check that Storybook loads brand tokens from globals.css. */
export function BrandSmoke() {
  return (
    <section className="flex min-h-[240px] flex-col justify-center bg-primary-gradient px-8 py-10 font-cocogoose text-white">
      <p className="m-0 text-sm uppercase tracking-wide text-secondary-light">Brand tokens</p>
      <h1 className="mt-2 mb-0 text-3xl">Next Show</h1>
      <p className="mt-3 mb-0 max-w-md text-white">
        Primary gradient, Cocogoose stack, and secondary accent from globals.css.
      </p>
    </section>
  )
}
