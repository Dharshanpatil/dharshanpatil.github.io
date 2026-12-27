/* Test portfolio intro state transitions with DOM and timer stand-ins.
   This validates the JavaScript logic, not visual rendering in a browser. */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");

const app = fs.readFileSync(path.join(__dirname, "../site/app.js"), "utf8");
const start = app.indexOf("// Portfolio splash is an illustrative terminal, not a real shell.");
const end = app.indexOf("const contactLinks=", start);
assert(start >= 0 && end > start, "Terminal code markers not found.");
const intro = app.slice(start, end);

function exercise(reducedMotion) {
  const nodes = new Map(), handlers = {}, timers = new Map();
  let clock = 0, timerID = 0, pipelineRuns = 0;
  function element(key) {
    if (!nodes.has(key)) {
      const classes = new Set();
      nodes.set(key, {
        hidden: false, style: {}, attrs: {}, children: [], inert: false,
        classList: {
          add: (...names) => names.forEach(n => classes.add(n)),
          remove: (...names) => names.forEach(n => classes.delete(n)),
          contains: n => classes.has(n)
        },
        setAttribute(name, value) { this.attrs[name] = value; },
        removeAttribute(name) { delete this.attrs[name]; },
        focus() { this.focused = true; },
        append(node) { this.children.push(node); },
        replaceChildren() { this.children = []; },
        addEventListener(name, callback) { this[name] = callback; },
        scrollIntoView() { this.scrolled = true; }
      });
    }
    return nodes.get(key);
  }
  const document = {
    querySelector: element,
    documentElement: element("html"),
    createElement: () => ({}),
    getElementById: id => element("#" + id),
    addEventListener: (event, callback) => { handlers[event] = callback; }
  };
  const sandbox = {
    document, location: {hash: ""},
    window: {scrollTo() {}, portfolioIntroReady: false}, reducedMotion,
    runPipeline() { pipelineRuns++; },
    setTimeout(callback, delay) {
      timers.set(++timerID, {callback, time: clock + delay});
      return timerID;
    },
    clearTimeout(id) { timers.delete(id); }
  };
  function drainTimers() {
    while (timers.size) {
      const [id, timer] = [...timers.entries()].sort((a,b) => a[1].time - b[1].time)[0];
      timers.delete(id); clock = timer.time; timer.callback();
    }
  }
  vm.runInNewContext(intro, sandbox);
  assert(element("html").classList.contains("intro-active"));
  assert(element("#siteContent").inert);
  handlers.keydown({key: "Enter", repeat: false, preventDefault() {}});
  drainTimers();
  assert(!element("html").classList.contains("intro-active"));
  assert(!element("#siteContent").inert);
  assert.equal(element("#bootProgressTrack").attrs["aria-valuenow"], "100");
  assert.equal(element("#bootScreen").attrs["aria-hidden"], "true");
  assert.equal(pipelineRuns, 1);
  element("#replayIntro").click();
  assert(element("html").classList.contains("intro-active"));
  assert.equal(element("#bootProgressTrack").attrs["aria-valuenow"], "0");
  assert.equal(element("#bootLogs").children.length, 0);
  element("#bootEnter").click();
  drainTimers();
  assert(!element("html").classList.contains("intro-active"));
  assert.equal(pipelineRuns, 2);
}
exercise(false);
exercise(true);
console.log("PASS: Enter, click/tap, loading, replay and reduced-motion state transitions.");
