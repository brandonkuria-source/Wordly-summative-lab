
const lookupForm = document.getElementById('lookup-form');
const termInput = document.getElementById('term-input');
const output = document.getElementById('output');

lookupForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const term = termInput.value.trim();
  if (!term) {
    showNotice('Please enter a word before searching.');
    return;
  }

  await loadWordEntry(term);
});

output.addEventListener('click', (event) => {
  const audioBtn = event.target.closest('[data-audio-src]');
  if (audioBtn) {
    const audioUrl = audioBtn.dataset.audioSrc;
    if (audioUrl) new Audio(audioUrl).play();
    return;
  }

  const synBtn = event.target.closest('[data-lookup-term]');
  if (synBtn) {
    const term = synBtn.dataset.lookupTerm;
    if (term) {
      termInput.value = term;
      loadWordEntry(term);
    }
  }
});

const showNotice = (message) => {
  output.innerHTML = `
    <div class="message-box">
      <p>${message}</p>
    </div>
  `;
};

const buildDefinitionBlock = (meaning) => {
  const synonymsArr = Array.isArray(meaning.synonyms) && meaning.synonyms.length
    ? meaning.synonyms.slice(0, 6)
    : [];

  const synonymsHtml = synonymsArr.length
    ? synonymsArr.map((s) => `<button class="synonym" type="button" data-lookup-term="${s}">${s}</button>`).join(' ')
    : 'No synonyms listed.';

  const definitions = meaning.definitions
    .map((def) => `<li>${def.definition}${def.example ? ` — <em>${def.example}</em>` : ''}</li>`)
    .join('');

  return `
    <section class="result-card">
      <h3>${meaning.partOfSpeech}</h3>
      <p><strong>Synonyms:</strong> ${synonymsHtml}</p>
      <ul>${definitions}</ul>
    </section>
  `;
};

const loadWordEntry = async (term) => {
  const endpoint = `https://api.dictionaryapi.dev/api/v2/entries/en/${term}`;

  try {
    const response = await fetch(endpoint);
    if (!response.ok) {
      showNotice('That word was not found. Please double-check the spelling.');
      return;
    }

    const results = await response.json();
    const [entry] = Array.isArray(results) ? results : [];
    if (!entry) {
      showNotice('No dictionary entry was returned.');
      return;
    }

    const { word, phonetics = [], meanings = [] } = entry;
    const audioSource = phonetics.find((item) => item.audio && item.audio.length > 0) || {};
    const phoneticText = audioSource.text ? audioSource.text : 'Pronunciation not available';

    const meaningBlocks = meanings.length
      ? meanings.map(buildDefinitionBlock).join('')
      : `<div class="result-card"><p>No definitions available.</p></div>`;

    const audioButton = audioSource.audio
      ? `<button class="play-audio" type="button" data-audio-src="${audioSource.audio}">🔊 Play audio</button>`
      : '';

    output.innerHTML = `
      <article class="result-card">
        <h2>${word}</h2>
        <p><strong>Pronunciation:</strong> ${phoneticText}</p>
        ${audioButton}
      </article>
      ${meaningBlocks}
    `;
  } catch (error) {
    console.error('Lookup error:', error);
    showNotice('A network issue occurred. Try again in a moment.');
  }
};



































































