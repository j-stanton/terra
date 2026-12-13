import { computed, onUnmounted, ref } from 'vue'

export function useStopwatch() {
  const seconds = ref(0)
  let handle = null

  const stop = () => {
    clearInterval(handle)
    handle = null
  }
  const resume = () => {
    handle ??= setInterval(() => seconds.value++, 1000)
  }
  const restart = () => {
    stop()
    seconds.value = 0
    resume()
  }
  onUnmounted(stop)

  const clock = computed(() => formatTime(seconds.value))
  return { seconds, clock, restart, resume, stop }
}

export function formatTime(total) {
  const minutes = Math.floor(total / 60)
  return `${minutes}:${String(total % 60).padStart(2, '0')}`
}
