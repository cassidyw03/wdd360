# Vue-proj

## Tutorial Reflection

Cassidy Whitehead

**What I built.** I started from the `create-vue` template and turned it into a little task list app. You can add tasks, check them off, filter by all, active, or done, delete them, and clear out everything that's finished. The template's `HelloWorld` and `TheWelcome` stuff is still sitting in `components/`, but `App.vue` doesn't use any of it, and I commented out the `main.css` import in `main.ts` so the default styles stopped fighting mine.

**Components.** I split it into three pieces. `Card.vue` is just a shell with a named `title` slot, a default slot for the body, and a `footer` slot that only shows up when `$slots.footer` exists, so a card without a footer doesn't leave an empty box at the bottom. `TaskInput.vue` owns the form, and `TaskItem.vue` is one row with a checkbox and a ✕ button. `App.vue` holds all the actual data, so the kids just display stuff and yell back up when something happens.

**Props and emits.** This was the part that clicked the most. `TaskItem` gets its task through `defineProps<{ task: Task }>()` and never changes it directly. It just emits `toggle` or `remove` with the id, and `App.vue` decides what to do. `TaskInput` does the same thing with an `add` event. Typing the emits like `defineEmits<{ add: [text: string] }>()` means TypeScript yells at me if I emit the wrong thing, which it did at least once.

**Reactivity.** `ref` holds the filter, and `computed` does the rest. `filteredTasks` picks which list to show, `remaining` counts what's not done, and `doneCount` is just the total minus that, so I didn't have to loop twice. The "Clear done (3)" button only appears when `doneCount > 0`, and the footer always says how many are left. Compared to Svelte, where I just reassign a variable and it updates, having to write `.value` everywhere in the script felt clunky at first, but it makes it really obvious which things are reactive.

**Template stuff.** `v-for` with `:key="task.id"` renders the list, `v-if` / `v-else` swaps in "Nothing here yet." when a filter is empty, and `:class="{ active: filter === f }"` highlights the current filter pill in that Vue green. `@submit.prevent` on the form means Enter adds a task without reloading the page, and `submit()` trims the text and bails if it's empty, so no blank tasks.

**Template refs and lifecycle.** In `TaskInput` I made `inputEl` a ref to the actual `<input>` and focus it in `onMounted`, so you can start typing the second the page loads. Small thing, but it feels so much nicer.

**Composable.** My favorite part is `composables/useLocalStorage.ts`. It reads the saved value when it starts, wraps it in a `ref`, and uses a `watch` with `{ deep: true }` to write it back whenever anything changes. The `deep` part matters because toggling `task.done` changes something inside the array, not the array itself, and without it the checkbox wouldn't save. Now `App.vue` just calls `useLocalStorage<Task[]>('tasks', [])` and refreshing the page doesn't wipe my list!

**Types.** `types.ts` has a `Task` interface and a `Filter` type that can only be `'all' | 'active' | 'done'`, so a typo in a filter name gets caught before it ever runs.

**What I'd do next.** Delete the leftover template components, add editing a task by double clicking it, and maybe use `Date.now()` a little less trustingly for ids since two fast adds could technically collide.

**AI use.** I used Claude to walk through the tutorial with me and explain props vs. emits and why the watch needed `deep`. I wrote it out and tested it myself in the browser.

---

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```
