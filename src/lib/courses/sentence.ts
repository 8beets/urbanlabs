// The fill-in search sentence ("Quiero aprender … en Barcelona, … …") on the homepage,
// city pages and search. It is a plain GET form; this only adds the topic's colour and,
// on the homepage, points the form and the topic tiles at the chosen city.

/** Gives the sentence's band the colour of the chosen topic. */
export function paintSentence(form: HTMLFormElement) {
  const topic = form.elements.namedItem('category');
  const band = form.closest<HTMLElement>('.band');
  if (!band || !(topic instanceof HTMLSelectElement)) return;
  if (topic.value) band.dataset.topic = topic.value;
  else delete band.dataset.topic;
}

export function enhanceSentence(form: HTMLFormElement) {
  form.addEventListener('change', () => paintSentence(form));
  paintSentence(form);
  const city = form.querySelector('[data-city-paths]');
  if (!(city instanceof HTMLSelectElement)) return;
  const tiles = [
    ...document.querySelectorAll<HTMLAnchorElement>('.tile[data-topic]'),
  ].map((tile) => ({ tile, home: tile.getAttribute('href') ?? '' }));
  // Topic pages exist only for topics a city has now, so other cities use the search.
  const follow = () => {
    form.action = city.value;
    for (const { tile, home } of tiles)
      tile.href = city.options[city.selectedIndex]?.defaultSelected
        ? home
        : `${city.value}?category=${encodeURIComponent(tile.dataset.topic ?? '')}`;
  };
  city.addEventListener('change', follow);
  // The browser may restore an earlier choice when the visitor comes back.
  window.addEventListener('pageshow', () => {
    follow();
    paintSentence(form);
  });
}
