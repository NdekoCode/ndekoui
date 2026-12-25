export function showVideo() {
  const video = document.querySelector('[data-course-video]');
  video?.scrollIntoView({ block: 'nearest' });
}
