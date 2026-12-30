// One recording at a time, across the whole page. Nothing here ever starts by itself: sound can give away someone who is hiding.
let current: HTMLAudioElement | null = null;

export function playAlone(a: HTMLAudioElement) {
  if (current && current !== a) current.pause();
  current = a;
  // an interrupted start (a quick pause) is normal; real failures arrive as the element's "error" event
  a.play().catch(() => {});
}
