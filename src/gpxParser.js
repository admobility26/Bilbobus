const invalidGpx = () => new Error('El GPX debe contener al menos dos puntos válidos.');

export function parseGpxDocument(document) {
  if (!document || document.querySelector('parsererror')) throw invalidGpx();

  const segments = [...document.getElementsByTagName('trkseg')];
  const points = [...document.getElementsByTagName('trkpt')].map(point => {
    const coordinates = [Number(point.getAttribute('lon')), Number(point.getAttribute('lat'))];
    const timeText = point.getElementsByTagName('time')[0]?.textContent;
    const time = timeText ? Date.parse(timeText) : Number.NaN;
    return {
      coordinates,
      time,
      segment: Math.max(0, segments.indexOf(point.parentNode)),
    };
  });

  const invalidPoint = points.some(({coordinates}) =>
    !coordinates.every(Number.isFinite) ||
    Math.abs(coordinates[0]) > 180 ||
    Math.abs(coordinates[1]) > 90
  );
  if (points.length < 2 || invalidPoint) throw invalidGpx();
  return points;
}

export function parseGpxText(text) {
  const document = new DOMParser().parseFromString(text, 'application/xml');
  return parseGpxDocument(document);
}

export function routeShape(points, maximumPoints = 9999) {
  const coordinates = points.map(point => point.coordinates);
  const stride = Math.max(1, Math.ceil(coordinates.length / maximumPoints));
  const shape = coordinates.filter((_, index) => index % stride === 0);
  const last = coordinates.at(-1);
  if (shape.at(-1) !== last) shape.push(last);
  return shape.map(coordinate => coordinate.map(value => Number(value.toFixed(7))));
}
