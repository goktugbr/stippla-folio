// "No sign-in, no data collected ... write to us on GitHub", with a link.
import { st } from './metinler.js';
import { ISSUES_URL } from './baglantilar.js';
import { openExtern } from '../core/extern-openen.js';

export default function GizlilikNotu(props) {
  const parca = () => {
    const metin = st('gb.not');
    const i = metin.lastIndexOf('GitHub');
    return [metin.slice(0, i), metin.slice(i + 'GitHub'.length)];
  };
  return (
    <p class={`stp-gizlilik-notu ${props.class || ''}`}>
      {parca()[0]}
      <a href="#" onClick={(e) => { e.preventDefault(); openExtern(ISSUES_URL); }}>GitHub</a>
      {parca()[1]}
    </p>
  );
}
