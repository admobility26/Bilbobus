import test from 'node:test';
import assert from 'node:assert/strict';
import {parseGpxDocument, routeShape} from '../src/gpxParser.js';

const point = (lon, lat, time, parentNode) => ({
  parentNode,
  getAttribute: name => name === 'lon' ? String(lon) : String(lat),
  getElementsByTagName: name => name === 'time' && time ? [{textContent: time}] : [],
});

const documentWith = specs => {
  const segments = specs.map(() => ({}));
  const points = specs.flatMap((values, segment) => values.map(value => point(...value, segments[segment])));
  return {
    querySelector: () => null,
    getElementsByTagName: name => name === 'trkseg' ? segments : name === 'trkpt' ? points : [],
  };
};

test('preserva tiempos y cambios de segmento del GPX', () => {
  const points = parseGpxDocument(documentWith([
    [[-2.95, 43.26, '2026-12-22T07:00:00Z']],
    [[-2.94, 43.27, '2026-12-22T07:01:00Z']],
  ]));
  assert.deepEqual(points.map(p => p.segment), [0, 1]);
  assert.equal(points[1].time - points[0].time, 60_000);
});

test('rechaza coordenadas inválidas o tracks incompletos', () => {
  assert.throws(() => parseGpxDocument(documentWith([[[181, 43, null], [-2, 43, null]]])));
  assert.throws(() => parseGpxDocument(documentWith([[[-2, 43, null]]])));
});

test('reduce el trazado conservando siempre el último punto', () => {
  const points = Array.from({length: 10}, (_, index) => ({coordinates: [-3 + index / 100, 43]}));
  const shape = routeShape(points, 4);
  assert.deepEqual(shape.at(-1), points.at(-1).coordinates);
  assert.ok(shape.length <= 5);
});
