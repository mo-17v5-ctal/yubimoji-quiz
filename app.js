const letters = ['あ','い','う','え','お'];
const state = {
  // アプリ内に保存した指文字画像（あ・い・う・え・お）。
  images: {
    あ: 'images/a.jpeg',
    い: 'images/i.jpeg',
    う: 'images/u.jpeg',
    え: 'images/e.jpeg',
    お: 'images/o.jpeg'
  },
  order: [], current: 0, score: 0, streak: 0, answered: false
};
const $ = (id) => document.getElementById(id);
const screens = ['intro','game','result'];

function show(name) { screens.forEach(id => $(id).classList.toggle('hidden', id !== name)); }
function shuffle(list) { return [...list].sort(() => Math.random() - .5); }
function setupUploads() {
  $('uploadGrid').innerHTML = letters.map(letter => `<label class="upload-item" id="upload-${letter}"><span>${letter}</span><small>画像を選ぶ</small><input type="file" accept="image/*" data-letter="${letter}"></label>`).join('');
  document.querySelectorAll('.upload-item input').forEach(input => input.addEventListener('change', e => {
    const file = e.target.files[0]; if (!file) return;
    const url = URL.createObjectURL(file); state.images[e.target.dataset.letter] = url;
    const label = $('upload-' + e.target.dataset.letter); label.querySelector('span').textContent = '';
    label.querySelector('small').remove(); const img = document.createElement('img'); img.src = url; img.alt = e.target.dataset.letter + 'の指文字'; label.append(img);
  }));
}
function start() { state.order = shuffle(letters); state.current = 0; state.score = 0; state.streak = 0; show('game'); renderQuestion(); }
function renderQuestion() {
  state.answered = false; const answer = state.order[state.current];
  $('progress').textContent = `${state.current + 1} / ${letters.length} 問目`;
  $('streak').textContent = state.streak; $('progressFill').style.width = `${(state.current / letters.length) * 100 + 20}%`;
  const image = $('handImage'); image.className = 'hand-image'; image.style.backgroundImage = '';
  if (state.images[answer]) { image.classList.add('has-photo'); image.style.backgroundImage = `url("${state.images[answer]}")`; image.setAttribute('aria-label', answer + 'の指文字'); }
  else { image.dataset.letter = answer; image.setAttribute('aria-label', answer + 'の指文字（画像未設定）'); }
  const options = shuffle(letters); $('choices').innerHTML = options.map(letter => `<button class="choice" data-letter="${letter}">${letter}</button>`).join('');
  document.querySelectorAll('.choice').forEach(button => button.addEventListener('click', () => answerQuestion(button, answer)));
  $('message').textContent = ''; $('message').className = 'message'; $('nextButton').classList.add('hidden');
}
function answerQuestion(button, answer) {
  if (state.answered) return; state.answered = true; const correct = button.dataset.letter === answer;
  document.querySelectorAll('.choice').forEach(b => { b.disabled = true; if (b.dataset.letter === answer) b.classList.add('correct'); });
  const message = $('message');
  if (correct) { state.score++; state.streak++; message.textContent = 'せいかい！すごい！'; message.classList.add('correct'); }
  else { state.streak = 0; button.classList.add('wrong'); message.textContent = `おしい！正解は「${answer}」`; message.classList.add('wrong'); }
  $('streak').textContent = state.streak; $('nextButton').textContent = state.current === letters.length - 1 ? '結果を見る →' : 'つぎの問題へ →'; $('nextButton').classList.remove('hidden');
}
function next() { if (state.current < letters.length - 1) { state.current++; renderQuestion(); return; } $('score').textContent = state.score; $('resultMessage').textContent = state.score === 5 ? 'パーフェクト！指文字マスター！' : state.score >= 3 ? 'いい調子！もう一度挑戦してみよう。' : 'ゆっくり覚えていこう。'; show('result'); }
$('startButton').addEventListener('click', start); $('retryButton').addEventListener('click', start); $('backButton').addEventListener('click', () => show('intro')); $('nextButton').addEventListener('click', next);
$('openSettings').addEventListener('click', () => $('settings').showModal()); setupUploads();
