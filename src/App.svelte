<script>
  import { createMachine } from "@zag-js/core"
  import { mount, unmount } from "svelte"
  import Harness from "./Harness.svelte"

  let result = $state(null)

  async function run() {
    const warnings = []
    const warn = console.warn
    console.warn = (...parts) => {
      warnings.push(String(parts[0]).replace(/%c/g, "").split("\n")[0])
      warn(...parts)
    }

    // A machine that keeps a read of its prop, as a frame callback would.
    let readValue
    let controls
    const machine = createMachine({
      initialState() {
        return "idle"
      },
      states: { idle: {} },
      entry: ["captureRead"],
      implementations: {
        actions: {
          captureRead({ prop }) {
            readValue = () => prop("value")
          },
        },
      },
    })

    const harness = mount(Harness, {
      target: document.createElement("div"),
      props: { machine, onReady: (next) => (controls = next) },
    })
    await Promise.resolve()
    const whileMounted = readValue()

    controls.setCount(1)
    await unmount(harness)
    const afterUnmount = readValue()

    console.warn = warn
    result = { whileMounted, afterUnmount, warnings }
  }

  run()
</script>

<main>
  <h1>A prop computed from a <code>$derived</code>, read after the machine stops</h1>
  <p>
    <code>Harness.svelte</code> passes <code>useMachine</code> a prop computed from its own
    <code>$derived</code> (<code>count * 2</code>). The machine keeps a read of that prop. The page mounts the harness,
    sets <code>count</code> to 1, unmounts it and then reads the prop.
  </p>
  <button onclick={run}>Run again</button>

  {#if result}
    <dl>
      <dt>Read while mounted (count 0)</dt>
      <dd data-testid="while-mounted">{result.whileMounted}</dd>
      <dt>Read after unmount (count 1, expected 2)</dt>
      <dd data-testid="after-unmount">{result.afterUnmount}</dd>
      <dt>Console warnings from the read (expected none)</dt>
      <dd data-testid="warnings">{result.warnings.length ? result.warnings.join(", ") : "none"}</dd>
    </dl>
  {/if}
</main>

<style>
  main {
    font-family: system-ui, sans-serif;
    max-width: 40rem;
    margin: 2rem auto;
    padding: 0 1rem;
    line-height: 1.5;
  }
  h1 {
    font-size: 1.25rem;
  }
  dt {
    font-weight: 600;
    margin-top: 0.75rem;
  }
  dd {
    margin: 0;
    font-family: ui-monospace, monospace;
  }
</style>
