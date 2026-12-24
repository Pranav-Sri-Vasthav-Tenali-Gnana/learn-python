import { MODULES, READY, files } from '../js/course.js';
import { flowFor } from '../js/flows.js';
const wanted = process.argv.slice(2);
let steps = 0, count = 0;
for (const m of MODULES) {
  if (!(wanted.length ? wanted.includes(m.id) : READY.has(m.id))) continue;
  const lessons = {};
  for (const file of files(m)) Object.assign(lessons, (await import('../js/lessons/' + file + '.js')).default);
  for (const [id] of m.ls) {
    const lesson = lessons[id];
    if (!lesson) throw Error('Missing lesson ' + id);
    count++;
    const boxes = Object.values(lesson.nodes).filter(d => !d.k);
    if (boxes.length < 2) throw Error('Need two diagram nodes for ' + id);
    for (const step of lesson.steps) {
      const flow = flowFor({ ...lesson, id }, step);
      if (!Array.isArray(flow) || flow.length < 2 || flow.some(row =>
        !Array.isArray(row) || ![3,5].includes(row.length) ||
        row.slice(3).some(i => !Number.isInteger(i) || !boxes[i]) ||
        row.slice(0, 3).some(s => typeof s !== 'string' || !s.trim())))
        throw Error('Missing or invalid animation for ' + id + ' / ' + step.n);
      steps++;
    }
  }
}
if (!steps) throw Error('No lessons selected');
console.log('checkflows: ' + count + ' lessons, ' + steps + ' steps, 0 problems');
