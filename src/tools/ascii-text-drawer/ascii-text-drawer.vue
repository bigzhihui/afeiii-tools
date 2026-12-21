<script setup lang="ts">
import figlet from 'figlet';
import { renderArt } from './ascii-text-drawer.service';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();
const input = ref('Ascii ART');
const font = useStorage('ascii-text-drawer:font', 'Standard');
const width = useStorage('ascii-text-drawer:width', '80');
const state = ref<'loading' | 'failed' | 'ready'>('loading');
const retry = ref(0);

// Keep all FIGlet font requests on the same origin.
figlet.defaults({ fontPath: `${import.meta.env.BASE_URL.replace(/\/$/, '')}/figlet-fonts` });

const fonts = [
  '1Row', '3-D', '3D Diagonal', '3D-ASCII', '3x5', '4Max', '5 Line Oblique', 'Acrobatic', 'Alligator',
  'Alligator2', 'Alpha', 'Alphabet', 'AMC 3 Line', 'AMC 3 Liv1', 'AMC AAA01', 'AMC Neko', 'AMC Razor',
  'AMC Razor2', 'AMC Slash', 'AMC Slider', 'AMC Thin', 'AMC Tubes', 'AMC Untitled', 'ANSI Regular',
  'ANSI Shadow', 'Arrows', 'ASCII New Roman', 'Avatar', 'B1FF', 'Banner', 'Banner3', 'Banner3-D', 'Banner4',
  'Barbwire', 'Basic', 'Bear', 'Bell', 'Benjamin', 'Big', 'Big Chief', 'Big Money-ne', 'Big Money-nw',
  'Big Money-se', 'Big Money-sw', 'Bigfig', 'Binary', 'Block', 'Blocks', 'Bloody', 'Bolger', 'Braced', 'Bright',
  'Broadway', 'Broadway KB', 'Bubble', 'Bulbhead', 'Caligraphy', 'Caligraphy2', 'Calvin S', 'Cards', 'Catwalk',
  'Chiseled', 'Chunky', 'Coinstak', 'Cola', 'Colossal', 'Computer', 'Contessa', 'Contrast', 'Cosmike',
  'Crawford', 'Crawford2', 'Crazy', 'Cricket', 'Cursive', 'Cyberlarge', 'Cybermedium', 'Cybersmall', 'Cygnet',
  'DANC4', 'Dancing Font', 'Decimal', 'Def Leppard', 'Delta Corps Priest 1', 'Diamond', 'Diet Cola', 'Digital',
  'Doh', 'Doom', 'DOS Rebel', 'Dot Matrix', 'Double', 'Double Shorts', 'Dr Pepper', 'DWhistled', 'Efti Chess',
  'Efti Font', 'Efti Italic', 'Efti Piti', 'Efti Robot', 'Efti Wall', 'Efti Water', 'Electronic', 'Elite',
  'Epic', 'Fender', 'Filter', 'Fire Font-k', 'Fire Font-s', 'Flipped', 'Flower Power', 'Four Tops', 'Fraktur',
  'Fun Face', 'Fun Faces', 'Fuzzy', 'Georgi16', 'Georgia11', 'Ghost', 'Ghoulish', 'Glenyn', 'Goofy', 'Gothic',
  'Graceful', 'Gradient', 'Graffiti', 'Greek', 'Heart Left', 'Heart Right', 'Henry 3D', 'Hex', 'Hieroglyphs',
  'Hollywood', 'Horizontal Left', 'Horizontal Right', 'ICL-1900', 'Impossible', 'Invita', 'Isometric1',
  'Isometric2', 'Isometric3', 'Isometric4', 'Italic', 'Ivrit', 'Jacky', 'Jazmine', 'Jerusalem',
  'JS Block Letters', 'JS Bracket Letters', 'JS Capital Curves', 'JS Cursive', 'JS Stick Letters', 'Katakana',
  'Kban', 'Keyboard', 'Knob', 'Konto', 'Konto Slant', 'Larry 3D', 'Larry 3D 2', 'LCD', 'Lean', 'Letters',
  'Lil Devil', 'Line Blocks', 'Linux', 'Lockergnome', 'Madrid', 'Marquee', 'Maxfour', 'Merlin1', 'Merlin2',
  'Mike', 'Mini', 'Mirror', 'Mnemonic', 'Modular', 'Morse', 'Morse2', 'Moscow', 'Mshebrew210', 'Muzzle',
  'Nancyj', 'Nancyj-Fancy', 'Nancyj-Improved', 'Nancyj-Underlined', 'Nipples', 'NScript', 'NT Greek',
  'NV Script', 'O8', 'Octal', 'Ogre', 'Old Banner', 'OS2', 'Pagga', 'Patorjk-HeX', 'Patorjk\'s Cheese', 'Pawp',
  'Peaks', 'Peaks Slant', 'Pebbles', 'Pepper', 'Poison', 'Puffy', 'Puzzle', 'Pyramid', 'Rammstein', 'Rectangles',
  'Red Phoenix', 'Relief', 'Relief2', 'Reverse', 'Roman', 'Rot13', 'Rotated', 'Rounded', 'Rowan Cap', 'Rozzo',
  'Runic', 'Runyc', 'S Blood', 'Santa Clara', 'Script', 'Serifcap', 'Shadow', 'Shimrod', 'Short', 'SL Script',
  'Slant', 'Slant Relief', 'Slide', 'Small', 'Small Caps', 'Small Isometric1', 'Small Keyboard', 'Small Poison',
  'Small Script', 'Small Shadow', 'Small Slant', 'Small Tengwar', 'Soft', 'Speed', 'Spliff', 'Stacey',
  'Stampate', 'Stampatello', 'Standard', 'Star Strips', 'Star Wars', 'Stellar', 'Stforek', 'Stick Letters',
  'Stop', 'Straight', 'Stronger Than All', 'Sub-Zero', 'Swamp Land', 'Swan', 'Sweet', 'Tanja', 'Tengwar', 'Term',
  'Test1', 'The Edge', 'Thick', 'Thin', 'THIS', 'Thorned', 'Three Point', 'Ticks', 'Ticks Slant', 'Tiles',
  'Tinker-Toy', 'Tombstone', 'Train', 'Trek', 'Tsalagi', 'Tubular', 'Twisted', 'Two Point', 'Univers',
  'USA Flag', 'Varsity', 'Wavy', 'Weird', 'Wet Letter', 'Whimsy', 'Wow',
];

const options = fonts.map(value => ({ label: value, value }));
if (!fonts.includes(font.value)) {
  font.value = 'Standard';
}

// Load once per selection. A slow response from a previous font must not replace the active one.
watch([font, retry], ([selected], _, onCleanup) => {
  let current = true;
  onCleanup(() => {
    current = false;
  });
  state.value = 'loading';
  if (!fonts.includes(selected)) {
    state.value = 'failed';
    return;
  }
  figlet.loadFont(selected as figlet.Fonts, (error) => {
    if (current) {
      state.value = error ? 'failed' : 'ready';
    }
  });
}, { immediate: true });

const result = computed(() => state.value === 'ready'
  ? renderArt(input.value, font.value as figlet.Fonts, width.value)
  : { output: '', notice: state.value });
const { copy } = useCopy({ source: () => result.value.output, text: () => t('common.copied') });
</script>

<template>
  <div flex flex-col gap-4>
    <c-input-text
      v-model:value="input" :label="t('tools.ascii-text-drawer.inputLabel')"
      :placeholder="t('tools.ascii-text-drawer.inputPlaceholder')" raw-text clearable multiline rows="2"
    />
    <div grid gap-3 sm:grid-cols-2>
      <div min-w-0>
        <div mb-1>
          {{ t('tools.ascii-text-drawer.fontLabel') }}
        </div>
        <n-select
          v-model:value="font" filterable :options="options" :placeholder="t('tools.ascii-text-drawer.selectFont')"
          :input-props="{ 'aria-label': t('tools.ascii-text-drawer.fontLabel') }"
        />
      </div>
      <c-input-text
        v-model:value="width" test-id="width" :label="t('tools.ascii-text-drawer.widthLabel')" placeholder="80" raw-text
      />
    </div>
    <div v-if="result.notice" role="status">
      {{ t(`tools.ascii-text-drawer.${result.notice}`) }}
      <c-button v-if="state === 'failed'" size="small" @click="retry++">
        {{ t('tools.ascii-text-drawer.retry') }}
      </c-button>
    </div>
    <c-card v-if="result.output" :title="t('tools.ascii-text-drawer.outputLabel')" class="art">
      <pre tabindex="0" :aria-label="t('tools.ascii-text-drawer.outputLabel')">{{ result.output }}</pre>
    </c-card>
    <div flex justify-center>
      <c-button data-test-id="copy" :disabled="!result.output" :aria-disabled="!result.output" @click="copy()">
        {{ t('common.copy') }}
      </c-button>
    </div>
  </div>
</template>

<style scoped>
.art {
  min-width: 0;
}

pre {
  margin: 0;
  max-height: 24rem;
  overflow: auto;
  white-space: pre;
  font: 14px/1.1 monospace;
}
</style>
