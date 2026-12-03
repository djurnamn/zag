<script>
  import { useMachine } from "@zag-js/svelte"

  let { machine, onReady } = $props()

  let count = $state(0)
  const doubled = $derived(count * 2)

  // The prop is computed from a $derived of this component.
  // svelte-ignore state_referenced_locally
  useMachine(machine, () => ({ value: doubled }))

  // svelte-ignore state_referenced_locally
  onReady({
    setCount(next) {
      count = next
    },
  })
</script>
