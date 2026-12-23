import { $, esc, riche, dire, voixOk } from './outils.js';

const doc = d => d ? `<article class="mail"><header><b>${esc(d.de)}</b><span>${esc(d.objet)}</span></header>${d.texte.split('\n\n').map(p => `<p>${riche(p).replace(/\n/g, '<br>')}</p>`).join('')}</article>` : '';
export const documents = e => [].concat(e.documents || e.document || []).map(doc).join('');
export const verdict = (ok, t) => `<div class="verdict ${ok ? 'juste' : 'faux'}"><b>${ok ? 'C’est juste.' : 'Pas encore.'}</b> ${esc(t)}</div>`;
export const boutonsVoix = () => '<div class="voix"><button type="button" class="btn ecouter">Écouter</button><button type="button" class="btn clair lent">Plus lentement</button><span class="petit" role="status"></span></div>';
export function brancherVoix(el, texte, debit = 0.92, ton = 1, langue = 'fr') {
  const lire = v => {
    if (langue === 'fr' && !voixOk()) $('.voix [role=status]', el).textContent = 'Aucune voix française trouvée. Sur Mac : Réglages Système, Accessibilité, Contenu énoncé, puis ajoutez une voix française.';
    dire(texte(), v, ton, langue);
  };
  $('.ecouter', el).onclick = () => lire(debit); $('.lent', el).onclick = () => lire(0.7);
}
