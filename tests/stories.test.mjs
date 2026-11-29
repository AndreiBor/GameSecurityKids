import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { test } from 'node:test';
import { characters, displays, stages } from '../src/illustrations.js';
import { bonus, chapters, clues } from '../src/stories.js';

function checkFile(path) {
  assert.ok(statSync(new URL(`../${path}`, import.meta.url)).size > 0, path);
}

for (const [chapterId, chapter] of Object.entries(chapters)) {
  test(`${chapter.title}: all routes reach a reward`, (context) => {
    const visited = new Set();
    const choices = new Set();
    const endings = chapterId === 'park' ? 'reunion' : 'internetEnd';

    function visit(id, previous, decisions) {
      assert.ok(Object.hasOwn(chapter.nodes, id), `Missing scene: ${id}`);
      assert.ok(!previous.includes(id), `Cycle before reward: ${[...previous, id].join(' → ')}`);
      const node = chapter.nodes[id];
      const path = [...previous, id];
      visited.add(id);
      assert.ok(stages[node.stage], `Missing illustration for ${id}`);
      assert.ok(node.lines.length > 0, `No dialogue in ${id}`);
      assert.equal([node.complete, node.next, node.choices].filter(Boolean).length, 1, id);

      if (node.choices) {
        choices.add(id);
        assert.ok(node.choices.length >= 2 && node.choices.length <= 3, id);
        assert.equal(new Set(node.choices.map(({ to }) => to)).size, node.choices.length, id);
        assert.ok(node.prompt, id);
        if (node.hotspot) assert.ok(node.choices[node.hotspot.choice], id);
        return node.choices.reduce((count, option) => count + visit(option.to, path, decisions + 1), 0);
      }
      if (node.next) return visit(node.next, path, decisions + Number(Boolean(node.activity)));

      assert.equal(id, endings, `Unfinished route: ${path.join(' → ')}`);
      assert.ok(decisions >= 3, `Too few decisions on ${path.join(' → ')}`);
      return 1;
    }

    const count = visit(chapter.start, [], 0);
    assert.equal(visited.size, Object.keys(chapter.nodes).length, 'Every scene must be reachable');
    assert.ok(choices.size >= 3, 'The story must have at least three decisions');
    const firstDecision = new Set();
    let node = chapter.nodes[chapter.start];
    while (node && !node.choices && !firstDecision.has(node)) {
      firstDecision.add(node);
      node = chapter.nodes[node.next];
    }
    assert.equal(node?.choices?.length, 3, 'The first choice must offer three branches');
    context.diagnostic(`${count} complete routes across ${visited.size} scenes`);
  });

  test(`${chapter.title}: local narration and pictures exist`, () => {
    checkFile(`assets/art/${chapter.cover}.webp`);
    checkFile(`assets/audio/result-${chapterId}.mp3`);
    for (const [id, node] of Object.entries(chapter.nodes)) {
      node.lines.forEach(({ speaker }, index) => {
        assert.ok(characters[speaker], `Unknown speaker in ${id}: ${speaker}`);
        checkFile(`assets/audio/${chapterId}-${id}-${index}.mp3`);
        checkFile(`assets/art/${characters[speaker].portrait}.webp`);
      });
      checkFile(`assets/art/lera-${node.mood}.webp`);
      if (node.activity || node.choices) checkFile(`assets/audio/${chapterId}-${id}-choices.mp3`);
    }
  });
}

test('Map, scene art and detective bonus are available locally', () => {
  for (const name of ['title', 'atlas', 'school']) checkFile(`assets/art/${name}.webp`);
  for (const scene of Object.values(stages)) {
    checkFile(`assets/art/${scene.image}.webp`);
    for (const actor of scene.actors) checkFile(`assets/art/${actor.name}.webp`);
    if (scene.display) assert.ok(displays[scene.display]);
  }
  assert.equal(clues.filter(({ signal }) => signal).length, 3);
  assert.equal(bonus.length, 3);
  bonus.forEach(({ answers }, index) => {
    checkFile(`assets/audio/bonus-${index}.mp3`);
    answers.forEach((_, answer) => checkFile(`assets/audio/bonus-${index}-${answer}.mp3`));
  });
});
