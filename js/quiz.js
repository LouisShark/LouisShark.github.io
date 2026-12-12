'use strict';

(() => {
  const puzzles = [...document.querySelectorAll('.puzzle')];
  const status = document.querySelector('.scoreboard span');
  const reset = document.querySelector('.scoreboard button');
  const answers = new Map();

  function score() {
    const hits = [...answers.values()].filter(Boolean).length;
    reset.disabled = !answers.size;
    const text = '已答 ' + answers.size + ' / ' + puzzles.length + '　答对 ' + hits + ' 题';
    status.textContent = text;
    return text;
  }
  puzzles.forEach((question, number) => {
    const details = question.querySelector('details');
    const options = [...question.querySelectorAll('ol li')].map((li, index) => {
      const letter = String.fromCharCode(65 + index);
      const button = document.createElement('button');
      const label = document.createElement('b');
      button.type = 'button';
      label.textContent = letter;
      button.append(label, document.createTextNode(li.textContent));
      button.dataset.option = letter;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        const correct = question.dataset.answer;
        const hit = correct === letter;
        answers.set(number, hit);
        for (const choice of options) {
          choice.setAttribute('aria-pressed', button === choice);
          choice.classList.toggle('correct', choice.dataset.option === correct);
        }
        details.open = true;
        details.querySelector('summary').textContent = (hit ? '答对了' : '你选了 ' + letter + '，正确答案是 ' + correct) + '　·　' + score();
      });
      li.replaceChildren(button);
      return button;
    });
  });
  reset.addEventListener('click', () => {
    for (const puzzle of puzzles) {
      puzzle.querySelector('details').open = false;
      puzzle.querySelector('summary').textContent = '查看解析';
      for (const choice of puzzle.querySelectorAll('button')) {
        choice.setAttribute('aria-pressed','false');
        choice.classList.remove('correct');
      }
    }
    answers.clear();
    score();
    document.querySelector('.prose h3').scrollIntoView();
    puzzles[0].querySelector('button').focus({preventScroll: true});
  });
  score();
})();
